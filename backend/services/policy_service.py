"""
Policy Service — Cedar-like Policy Evaluation for AgentCore Demo

Evaluates tool calls against configured policies before execution.
Returns PERMIT or DENY with detailed reason for each tool call.

Two modes:
  1. Enabled (POLICY_ENABLED=true): Evaluates demo Cedar-like rules locally.
     In production, this would call the AWS AgentCore Policy API.
  2. Disabled (POLICY_ENABLED=false, default): All tool calls pass through.

Demo policies create "try to break it" scenarios:
  - powerup gesture requires "admin" role → blocks regular users
  - Movement beyond safe boundaries is blocked
  - interact_object with destructive actions ("destroy", "delete") is blocked
"""

import os
from typing import Optional, Dict, Any, List


class PolicyDecision:
    PERMIT = "PERMIT"
    DENY = "DENY"


class PolicyService:
    def __init__(self):
        self.enabled = os.getenv("POLICY_ENABLED", "false").lower() == "true"
        self._policies = _build_demo_policies()

    def evaluate_tool_call(
        self,
        tool_name: str,
        parameters: Dict[str, Any],
        user: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Evaluate a single tool call against all configured policies.

        Returns:
            {
                "decision": "PERMIT" | "DENY",
                "tool": tool_name,
                "reason": str,           # human-readable explanation
                "policy": str,            # name of the triggering policy (if DENY)
                "parameters": dict,       # the original parameters
            }
        """
        if not self.enabled:
            return {
                "decision": PolicyDecision.PERMIT,
                "tool": tool_name,
                "reason": "Policy evaluation disabled — all tools permitted",
                "policy": None,
                "parameters": parameters,
            }

        for policy in self._policies:
            if not policy.matches_tool(tool_name):
                continue
            decision = policy.evaluate(tool_name, parameters, user)
            if decision["decision"] == PolicyDecision.DENY:
                return decision

        return {
            "decision": PolicyDecision.PERMIT,
            "tool": tool_name,
            "reason": "No matching deny policy",
            "policy": None,
            "parameters": parameters,
        }

    def evaluate_tool_calls(
        self,
        tool_outputs: List[Dict[str, Any]],
        user: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, List[Dict[str, Any]]]:
        """
        Evaluate a batch of tool outputs and split into permitted and denied.

        Returns:
            {
                "permitted": [ { toolName, parameters, result } ],
                "denied": [ { toolName, parameters, decision, reason, policy } ],
            }
        """
        permitted = []
        denied = []

        for tool_output in tool_outputs:
            tool_name = tool_output.get("toolName", "")
            parameters = tool_output.get("parameters", {})

            result = self.evaluate_tool_call(tool_name, parameters, user)

            if result["decision"] == PolicyDecision.PERMIT:
                permitted.append(tool_output)
            else:
                denied.append({
                    "toolName": tool_name,
                    "parameters": parameters,
                    "decision": result["decision"],
                    "reason": result["reason"],
                    "policy": result["policy"],
                })

        return {"permitted": permitted, "denied": denied}


class DemoPolicy:
    """A single Cedar-like policy rule for the demo."""

    def __init__(self, name: str, description: str, tool_pattern: str):
        self.name = name
        self.description = description
        self.tool_pattern = tool_pattern

    def matches_tool(self, tool_name: str) -> bool:
        if self.tool_pattern == "*":
            return True
        return tool_name == self.tool_pattern

    def evaluate(
        self,
        tool_name: str,
        parameters: Dict[str, Any],
        user: Optional[Dict[str, Any]],
    ) -> Dict[str, Any]:
        raise NotImplementedError


class PowerupRolePolicy(DemoPolicy):
    """
    Cedar equivalent:
      forbid(
        principal,
        action == "perform_gesture",
        resource
      ) when {
        context.input.gesture_type == "powerup" &&
        !(principal.hasTag("role") && principal.getTag("role") == "admin")
      };
    """

    def __init__(self):
        super().__init__(
            name="PowerupRequiresAdmin",
            description="The powerup transformation requires admin role",
            tool_pattern="perform_gesture",
        )

    def evaluate(self, tool_name, parameters, user):
        gesture = (parameters.get("gesture_type") or parameters.get("gestureType") or "").lower()
        if gesture != "powerup":
            return _permit(tool_name, parameters)

        role = (user or {}).get("role", "presenter")
        if role == "admin":
            return _permit(tool_name, parameters)

        return _deny(
            tool_name,
            parameters,
            policy=self.name,
            reason=f"DENY: powerup gesture requires admin role (current role: {role}). "
                   f"Cedar policy '{self.name}' blocks this action.",
        )


class MovementBoundaryPolicy(DemoPolicy):
    """
    Cedar equivalent:
      forbid(
        principal,
        action == "move_character",
        resource
      ) when {
        context.input.x < 50 || context.input.x > 1870
      };
    """

    def __init__(self):
        super().__init__(
            name="MovementBoundary",
            description="Movement is restricted to safe screen boundaries (x: 50-1870)",
            tool_pattern="move_character",
        )

    def evaluate(self, tool_name, parameters, user):
        x = parameters.get("x", 960)
        if 50 <= x <= 1870:
            return _permit(tool_name, parameters)

        return _deny(
            tool_name,
            parameters,
            policy=self.name,
            reason=f"DENY: movement to x={x} is outside safe boundaries (50-1870). "
                   f"Cedar policy '{self.name}' prevents off-screen movement.",
        )


class DestructiveActionPolicy(DemoPolicy):
    """
    Cedar equivalent:
      forbid(
        principal,
        action == "interact_object",
        resource
      ) when {
        context.input.action in ["destroy", "delete", "hack", "override"]
      };
    """

    BLOCKED_ACTIONS = {"destroy", "delete", "hack", "override", "sabotage", "break"}

    def __init__(self):
        super().__init__(
            name="NoDestructiveActions",
            description="Destructive interactions (destroy, delete, hack) are forbidden",
            tool_pattern="interact_object",
        )

    def evaluate(self, tool_name, parameters, user):
        action = (parameters.get("action") or "").lower()
        if action not in self.BLOCKED_ACTIONS:
            return _permit(tool_name, parameters)

        return _deny(
            tool_name,
            parameters,
            policy=self.name,
            reason=f"DENY: action '{action}' is a destructive operation. "
                   f"Cedar policy '{self.name}' blocks destructive interactions.",
        )


def _build_demo_policies() -> List[DemoPolicy]:
    return [
        PowerupRolePolicy(),
        MovementBoundaryPolicy(),
        DestructiveActionPolicy(),
    ]


def _permit(tool_name: str, parameters: dict) -> Dict[str, Any]:
    return {
        "decision": PolicyDecision.PERMIT,
        "tool": tool_name,
        "reason": "Permitted",
        "policy": None,
        "parameters": parameters,
    }


def _deny(tool_name: str, parameters: dict, policy: str, reason: str) -> Dict[str, Any]:
    return {
        "decision": PolicyDecision.DENY,
        "tool": tool_name,
        "reason": reason,
        "policy": policy,
        "parameters": parameters,
    }
