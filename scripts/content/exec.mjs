// Small process helpers for the content pipeline.
import { spawn } from "node:child_process";

/** Runs a command; resolves { code, out } with stdout and stderr combined. Never rejects on a non-zero exit. */
export function run(cmd, args, { cwd, env, timeoutMs = 600_000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd, env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    const timer = setTimeout(() => child.kill("SIGKILL"), timeoutMs);
    child.on("error", reject);
    child.on("close", (code, signal) => {
      clearTimeout(timer);
      resolve({ code: signal ? 124 : code, out: out.trim() });
    });
  });
}

/** Like run, but throws with the output when the command fails. */
export async function must(cmd, args, opts) {
  const res = await run(cmd, args, opts);
  if (res.code !== 0) throw new Error(`${cmd} ${args.slice(0, 3).join(" ")} failed (${res.code}): ${res.out.slice(-600)}`);
  return res.out;
}

const WRITE_TOOLS = "Read,Edit,Write,Glob,Grep,WebSearch,WebFetch";
const READ_TOOLS = "Read,Glob,Grep,WebSearch,WebFetch";

/**
 * Runs Claude Code headless in `cwd` and returns its final message.
 * The agent gets file and web tools only: no shell, no git, no MCP servers, and none
 * of this Mac's user settings, hooks or skills. File edits are limited to `cwd`.
 */
export async function runAgent(cwd, prompt, { readOnly = false, timeoutMs = 20 * 60_000 } = {}) {
  const out = await must(
    "claude",
    [
      "-p",
      prompt,
      "--tools",
      readOnly ? READ_TOOLS : WRITE_TOOLS,
      // Listing a tool does not grant it: without this, web searches and fetches are refused.
      "--allowedTools",
      readOnly ? READ_TOOLS : WRITE_TOOLS,
      "--permission-mode",
      "acceptEdits",
      "--setting-sources",
      "",
      "--strict-mcp-config",
      "--disable-slash-commands",
      "--no-session-persistence",
      "--output-format",
      "json",
    ],
    { cwd, timeoutMs },
  );
  const result = JSON.parse(out);
  if (result.is_error) throw new Error(`agent error: ${String(result.result).slice(0, 400)}`);
  return String(result.result ?? "").trim();
}
