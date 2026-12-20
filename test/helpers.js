import { main } from '../src/cli.js';

// Runs the CLI in-process and captures its output. Optional `io` fields are
// only added when the caller asks for them, so existing two-argument calls
// keep main's defaults.
export async function run(
  args,
  cwd = process.cwd(),
  { tty = false, env, stateDir, stdinText } = {},
) {
  let stdout = '';
  let stderr = '';
  const io = {
    cwd,
    ...(env === undefined ? {} : { env }),
    ...(stateDir === undefined ? {} : { stateDir }),
    ...(stdinText === undefined ? {} : { stdinText }),
    stdout: { isTTY: tty, write: (s) => { stdout += s; } },
    stderr: { write: (s) => { stderr += s; } },
  };
  const code = await main(args, io);
  return { code, stdout, stderr };
}

// Runs a hook event through the CLI with the payload the real hook sends.
export async function hook(event, repo, stateDir, sessionId = 's1') {
  const result = await run(['hook', event], repo.dir, {
    stateDir,
    stdinText: JSON.stringify({
      session_id: sessionId,
      cwd: repo.dir,
      hook_event_name: event,
    }),
  });
  return {
    ...result,
    json: result.stdout.trim() ? JSON.parse(result.stdout) : null,
  };
}
