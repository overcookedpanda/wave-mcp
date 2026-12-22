import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * The exact shell command for this checkout's CLI, e.g.
 * `node ~/src/general/wave-mcp/bin/wave-mcp.js login`. Messages that ask the
 * user to run something use it, so an agent in any lane can pass on a command
 * that works as-is (the `wave-mcp` name is only on PATH after npm link).
 */
const BIN = fileURLToPath(new URL('../bin/wave-mcp.js', import.meta.url));
const HOME = os.homedir();
const PACKAGE = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).name;

/**
 * True when started by npx: the code then lives in npx's cache folder, which
 * can be cleared, so commands for the user go through npx as well.
 */
export const VIA_NPX = /[\\/]_npx[\\/]/.test(BIN);
export const PACKAGE_NAME = PACKAGE;
const tilde = (p) => (HOME && p.startsWith(`${HOME}/`) ? `~/${p.slice(HOME.length + 1)}` : p);
/** The package folder as shown to users, e.g. ~/src/wave-mcp. */
export const PACKAGE_DIR = tilde(path.dirname(path.dirname(BIN)));

function binPath() {
  // cmd.exe takes single quotes literally; double quotes work in cmd, PowerShell and Git Bash,
  // except around $ and `, which PowerShell and Bash expand. No quoting of such a path works in
  // all three, so it gets single quotes: right in PowerShell and Git Bash, not in cmd.
  if (process.platform === 'win32' && !/[$`]/.test(BIN)) return `"${BIN}"`;
  const p = HOME && BIN.startsWith(`${HOME}/`) ? `~/${BIN.slice(HOME.length + 1)}` : BIN;
  return /[\s'"$`\\]/.test(p) ? `'${BIN.replace(/'/g, `'\\''`)}'` : p;
}

export const HOST = os.hostname();

export function cli(args = '') {
  const base = VIA_NPX ? `npx -y ${PACKAGE}` : `node ${binPath()}`;
  return `${base}${args ? ` ${args}` : ''}`;
}

/** "In a terminal on <host> (not in this chat), run: <command>" */
export function runInTerminal(args) {
  return `in a terminal on ${HOST} (not in the chat), run: ${cli(args)}`;
}
