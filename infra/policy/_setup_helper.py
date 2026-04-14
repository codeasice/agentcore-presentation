"""
Helper for policy/setup.ps1 — creates a policy engine and attaches Cedar policies.

Uses boto3 because bedrock-agentcore-control is not in the standard AWS CLI.
AgentCore requires one Cedar statement per policy object, so this script
splits the .cedar file on ``// --- name ---`` delimiters.

The placeholder ``{{GATEWAY_ARN}}`` in Cedar text is replaced with the real
gateway ARN read from infra/gateway/.state.

Usage:
    python _setup_helper.py <project_prefix> <region> <cedar_file> [--emit-state]
"""

import re
import sys
import boto3
from pathlib import Path
from botocore.exceptions import ClientError


def _safe_name(prefix, suffix):
    return re.sub(r"[^A-Za-z0-9_]", "_", f"{prefix}_{suffix}")


def _find_engine(client, name):
    try:
        for eng in client.list_policy_engines().get("policyEngines", []):
            if eng.get("name") == name:
                return eng["policyEngineArn"], eng["policyEngineId"]
    except ClientError:
        pass
    return None, None


def _read_gateway_arn():
    """Read the GATEWAY_ARN from infra/gateway/.state."""
    state_file = Path(__file__).resolve().parent.parent / "gateway" / ".state"
    if not state_file.exists():
        return None
    for line in state_file.read_text().splitlines():
        if line.startswith("GATEWAY_ARN="):
            return line.split("=", 1)[1].strip()
    return None


def _split_cedar(text):
    """Split a .cedar file into (name, statement) pairs on ``// --- name ---`` lines."""
    parts = []
    current_name = "default"
    current_lines = []

    for line in text.splitlines():
        m = re.match(r"^//\s*---\s*(\S+)\s*---", line)
        if m:
            if current_lines:
                stmt = "\n".join(current_lines).strip()
                if stmt:
                    parts.append((current_name, stmt))
            current_name = m.group(1)
            current_lines = []
        else:
            current_lines.append(line)

    if current_lines:
        stmt = "\n".join(current_lines).strip()
        if stmt:
            parts.append((current_name, stmt))

    return [(n, s) for n, s in parts if _has_cedar_statement(s)]


def _has_cedar_statement(text):
    stripped = re.sub(r"//[^\n]*", "", text).strip()
    return bool(stripped)


def main():
    prefix = sys.argv[1] if len(sys.argv) > 1 else "agentcore-demo"
    region = sys.argv[2] if len(sys.argv) > 2 else "us-east-1"
    cedar_file = sys.argv[3] if len(sys.argv) > 3 else None
    emit_state = "--emit-state" in sys.argv

    log = (lambda msg: None) if emit_state else (lambda msg: print(msg))

    client = boto3.client("bedrock-agentcore-control", region_name=region)
    engine_name = _safe_name(prefix, "policy_engine")

    engine_arn, engine_id = _find_engine(client, engine_name)
    if engine_arn:
        log(f"[OK]    Policy engine already exists: {engine_arn}")
    else:
        log(f"[INFO]  Creating policy engine '{engine_name}'...")
        try:
            resp = client.create_policy_engine(name=engine_name)
            engine_arn = resp["policyEngineArn"]
            engine_id = resp["policyEngineId"]
            log(f"[OK]    Created policy engine: {engine_arn}")
        except ClientError as e:
            print(f"[ERROR] {e}", file=sys.stderr)
            sys.exit(1)

    if not engine_id:
        engine_id = engine_arn.rsplit("/", 1)[-1] if "/" in engine_arn else engine_arn

    gateway_arn = _read_gateway_arn()
    if gateway_arn:
        log(f"[OK]    Using gateway ARN: {gateway_arn}")
    else:
        log("[WARN]  No gateway ARN found in infra/gateway/.state — Cedar {{GATEWAY_ARN}} will not be replaced")

    policy_arns = []

    if cedar_file:
        cedar_text = Path(cedar_file).read_text(encoding="utf-8")
        if gateway_arn:
            cedar_text = cedar_text.replace("{{GATEWAY_ARN}}", gateway_arn)
        statements = _split_cedar(cedar_text)

        for stmt_name, stmt_body in statements:
            policy_name = _safe_name(prefix, stmt_name)
            log(f"[INFO]  Creating policy '{policy_name}'...")
            try:
                resp = client.create_policy(
                    name=policy_name,
                    policyEngineId=engine_id,
                    definition={"cedar": {"statement": stmt_body}},
                )
                arn = resp["policyArn"]
                policy_arns.append(arn)
                log(f"[OK]    Created policy: {arn}  (status: {resp.get('status')})")
            except ClientError as e:
                err_code = e.response.get("Error", {}).get("Code", "")
                if err_code == "ConflictException":
                    log(f"[OK]    Policy '{policy_name}' already exists, skipping")
                else:
                    print(f"[ERROR] {e}", file=sys.stderr)
                    sys.exit(1)

    if emit_state:
        print(f"ENGINE_ARN={engine_arn}")
        for i, arn in enumerate(policy_arns):
            print(f"POLICY_ARN_{i}={arn}")

    log("[OK]    Policy setup complete!")


if __name__ == "__main__":
    main()
