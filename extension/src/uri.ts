// Links that a script opens to drive the extension, e.g. from PowerShell:
//   Start-Process "vscode://gofl.gofl-vscode/load?mode=e0&prompt=D%3A%5Crun%5Cprompt.json"
// mode    e0 | e1: sets gofl.agentMode, so the extension follows the run's mode.
// prompt  optional: a file with the output of `gofl crash -agent-prompt -format json`;
//         the extension shows it as if it had built it (notes, tree, snapshots).
// Pure, so it is tested without VS Code.

export interface GoflLink {
  mode?: 'e0' | 'e1';
  prompt?: string;
}

export class LinkError extends Error {}

/** Reads the path and query of a vscode://gofl.gofl-vscode/... link. */
export function parseLink(path: string, query: string): GoflLink {
  const action = path.replace(/^\/+|\/+$/g, '');
  if (action !== 'load' && action !== 'mode') {
    throw new LinkError(`unknown link "/${action}" (want /load or /mode)`);
  }
  const q = new URLSearchParams(query);
  const link: GoflLink = {};
  const m = q.get('mode');
  if (m !== null) {
    const v = m.trim().toLowerCase();
    if (v !== 'e0' && v !== 'e1') throw new LinkError(`unknown mode "${m}" (want e0 or e1)`);
    link.mode = v;
  }
  const p = q.get('prompt');
  if (p !== null && p.trim()) link.prompt = p.trim();
  if (!link.mode && !link.prompt) throw new LinkError('the link gives neither mode nor prompt');
  return link;
}

/** The setting value for a prompt's mode ("E0" -> "e0"). */
export const settingOf = (mode: 'E0' | 'E1'): 'e0' | 'e1' => (mode === 'E0' ? 'e0' : 'e1');
