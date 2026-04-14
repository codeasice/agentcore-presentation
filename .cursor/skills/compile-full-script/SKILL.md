---
name: compile-full-script
description: Combine all practice scene markdown files from public/practice-tool/scenes/ into a single public/practice-tool/full-script.md. Use when the user says "compile full script", "update full script", "combine scenes", or "rebuild the script".
---

# Compile Full Script

Assembles `public/practice-tool/full-script.md` from all individual scene files in `public/practice-tool/scenes/`.

## Process

1. **Glob** for `public/practice-tool/scenes/*.md` to discover all scene files
2. **Read** every scene file (batch all reads in one call)
3. For each scene file, in numeric filename order (01, 02, 03…):
   - Keep the `# N. Title` heading and `> Duration:` line
   - For each `## step-id — Step Title` section, extract only the content under `### Script`
   - Discard `### Stage Directions`, `### Notes`, `### Recordings`, and `## Scene Notes` sections
4. Concatenate all extracted content with `---` separators between steps
5. **Write** the result to `public/practice-tool/full-script.md` with a `# Full Presentation Script` header

## Output Format

```markdown
# Full Presentation Script

---

# 1. Scene Title
> Duration: ~X min

## step-id — Step Title

Script content here…

---

## next-step — Next Step Title

More script content…

---

# 2. Next Scene Title
> Duration: ~Y min

…
```

## Rules

- Preserve all markdown formatting (bold, italic, etc.) from the Script sections
- Do NOT include Stage Directions, Notes, or Recordings content
- Do NOT include `## Scene Notes` sections
- Sort scenes by the numeric prefix in the filename (01, 02, 03…)
- Preserve step order as they appear within each scene file
