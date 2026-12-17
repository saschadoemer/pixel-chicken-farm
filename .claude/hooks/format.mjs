// PostToolUse hook: formats the file Claude just edited or wrote with Biome.
// Files that Biome does not format (Markdown, files outside the project) are left alone.
// The hook never blocks: every failure ends quietly with exit code 0.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { isAbsolute, join, relative } from "node:path";

let input = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  input += chunk;
});
process.stdin.on("end", () => {
  try {
    const filePath = JSON.parse(input)?.tool_input?.file_path;
    const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
    if (typeof filePath !== "string" || !existsSync(filePath)) return;
    const inside = relative(projectDir, filePath);
    if (inside.startsWith("..") || isAbsolute(inside)) return;
    const biome = join(projectDir, "node_modules", ".bin", "biome");
    if (!existsSync(biome)) return;
    spawnSync(
      biome,
      ["format", "--write", "--no-errors-on-unmatched", "--files-ignore-unknown=true", filePath],
      { cwd: projectDir, stdio: "ignore", timeout: 10_000 },
    );
  } catch {
    // Formatting is a convenience; the verification command catches what is left.
  }
});
