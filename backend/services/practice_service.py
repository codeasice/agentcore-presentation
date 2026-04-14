"""
Practice Tool persistence service.
Reads and writes per-scene markdown files used as the practice-tool "database".
"""
from pathlib import Path
from typing import Any
import re


class PracticeService:
    def __init__(self, scenes_dir: str | Path):
        self.scenes_dir = Path(scenes_dir)
        self.scenes_dir.mkdir(parents=True, exist_ok=True)

    # ── Public API ────────────────────────────────────────────

    def list_scenes(self) -> list[dict]:
        results = []
        for p in sorted(self.scenes_dir.glob("*.md")):
            data = self._read_and_parse(p)
            results.append({
                "id": p.stem,
                "title": data.get("title", p.stem),
                "duration": data.get("duration", ""),
                "steps": [
                    {"id": s["id"], "label": s.get("label", s["id"])}
                    for s in data.get("steps", [])
                ],
            })
        return results

    def read_scene(self, scene_id: str) -> dict | None:
        p = self.scenes_dir / f"{scene_id}.md"
        if not p.exists():
            return None
        return self._read_and_parse(p)

    def update_scene_notes(self, scene_id: str, notes: str) -> dict:
        data = self._require(scene_id)
        data["sceneNotes"] = notes
        self._write(scene_id, data)
        return data

    def update_step_script(self, scene_id: str, step_id: str, script: str) -> dict:
        data = self._require(scene_id)
        step = self._find_step(data, step_id)
        step["script"] = script
        self._write(scene_id, data)
        return step

    def update_step_notes(self, scene_id: str, step_id: str, notes: str) -> dict:
        data = self._require(scene_id)
        step = self._find_step(data, step_id)
        step["notes"] = notes
        self._write(scene_id, data)
        return step

    def append_recording(self, scene_id: str, step_id: str, transcript: str, timestamp: str) -> dict:
        data = self._require(scene_id)
        step = self._find_step(data, step_id)
        step.setdefault("recordings", []).insert(0, {
            "timestamp": timestamp,
            "transcript": transcript,
        })
        self._write(scene_id, data)
        return {"timestamp": timestamp, "transcript": transcript}

    # ── Markdown parsing ──────────────────────────────────────

    def _read_and_parse(self, path: Path) -> dict:
        return self.parse_scene_md(path.read_text(encoding="utf-8"))

    @staticmethod
    def parse_scene_md(content: str) -> dict:
        lines = content.split("\n")
        data: dict[str, Any] = {"title": "", "duration": "", "sceneNotes": "", "steps": []}
        current_step: dict[str, Any] | None = None
        section: str | None = None  # script | directions | notes | recordings
        recording_buf: dict[str, str] | None = None
        buf: list[str] = []

        def flush_section():
            nonlocal buf, recording_buf
            text = "\n".join(buf).strip()
            if current_step is None:
                if section == "sceneNotes":
                    data["sceneNotes"] = text
            else:
                if section == "script":
                    current_step["script"] = text
                elif section == "directions":
                    current_step["stageDirections"] = text
                elif section == "notes":
                    current_step["notes"] = text
                elif section == "recordings" and recording_buf:
                    recording_buf["transcript"] = text
                    if text:
                        current_step.setdefault("recordings", []).append(recording_buf)
                    recording_buf = None
            buf = []

        for raw_line in lines:
            line = raw_line.rstrip("\r")

            # H1 — scene title
            if line.startswith("# ") and not line.startswith("## "):
                data["title"] = line[2:].strip()
                continue

            # Blockquote — duration
            m = re.match(r"^>\s*Duration:\s*(.+)", line)
            if m:
                data["duration"] = m.group(1).strip()
                continue

            # H2 — either "Scene Notes" or a step header
            if line.startswith("## "):
                flush_section()
                heading = line[3:].strip()
                if heading.lower() == "scene notes":
                    section = "sceneNotes"
                    current_step = None
                    buf = []
                else:
                    parts = heading.split(" — ", 1)
                    step_id = parts[0].strip()
                    step_label = parts[1].strip() if len(parts) > 1 else step_id
                    current_step = {
                        "id": step_id,
                        "label": step_label,
                        "script": "",
                        "stageDirections": "",
                        "notes": "",
                        "recordings": [],
                    }
                    data["steps"].append(current_step)
                    section = None
                    buf = []
                continue

            # H3 — subsection within a step
            if line.startswith("### ") and current_step is not None:
                flush_section()
                heading = line[4:].strip().lower()
                if heading == "script":
                    section = "script"
                elif heading in ("stage directions", "stagedirections"):
                    section = "directions"
                elif heading == "notes":
                    section = "notes"
                elif heading == "recordings":
                    section = "recordings"
                else:
                    section = None
                buf = []
                continue

            # H4 inside recordings — individual recording timestamp
            if line.startswith("#### ") and section == "recordings" and current_step is not None:
                if recording_buf:
                    text = "\n".join(buf).strip()
                    recording_buf["transcript"] = text
                    if text:
                        current_step.setdefault("recordings", []).append(recording_buf)
                ts = line[5:].strip()
                recording_buf = {"timestamp": ts, "transcript": ""}
                buf = []
                continue

            # Horizontal rule — skip
            if re.match(r"^---+\s*$", line):
                continue

            buf.append(line)

        flush_section()
        return data

    # ── Markdown rendering ────────────────────────────────────

    @staticmethod
    def render_scene_md(data: dict) -> str:
        lines: list[str] = []
        lines.append(f"# {data.get('title', '')}")
        lines.append("")
        if data.get("duration"):
            lines.append(f"> Duration: {data['duration']}")
            lines.append("")

        lines.append("## Scene Notes")
        lines.append("")
        if data.get("sceneNotes"):
            lines.append(data["sceneNotes"])
        lines.append("")

        for step in data.get("steps", []):
            lines.append("---")
            lines.append("")
            lines.append(f"## {step['id']} — {step.get('label', step['id'])}")
            lines.append("")

            lines.append("### Script")
            lines.append("")
            lines.append(step.get("script", ""))
            lines.append("")

            lines.append("### Stage Directions")
            lines.append("")
            lines.append(step.get("stageDirections", ""))
            lines.append("")

            lines.append("### Notes")
            lines.append("")
            lines.append(step.get("notes", ""))
            lines.append("")

            lines.append("### Recordings")
            lines.append("")
            for rec in step.get("recordings", []):
                lines.append(f"#### {rec['timestamp']}")
                lines.append("")
                lines.append(rec["transcript"])
                lines.append("")

        return "\n".join(lines)

    # ── Helpers ───────────────────────────────────────────────

    def _write(self, scene_id: str, data: dict):
        p = self.scenes_dir / f"{scene_id}.md"
        p.write_text(self.render_scene_md(data), encoding="utf-8")

    def _require(self, scene_id: str) -> dict:
        data = self.read_scene(scene_id)
        if data is None:
            raise FileNotFoundError(f"Scene '{scene_id}' not found")
        return data

    @staticmethod
    def _find_step(data: dict, step_id: str) -> dict:
        for s in data.get("steps", []):
            if s["id"] == step_id:
                return s
        raise KeyError(f"Step '{step_id}' not found")

