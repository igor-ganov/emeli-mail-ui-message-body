/**
 * Build the sandboxed document that wraps an already-sanitized email body.
 *
 * Pure and unit-testable. The wrapper adds a strict Content-Security-Policy as
 * defense-in-depth: `default-src 'none'` denies scripts, frames, connections and
 * objects outright; images are `data:` only until the user consents to remote
 * content. `<base target="_blank">` sends any link click to a new context (the
 * iframe itself carries no `allow-same-origin`/`allow-scripts`).
 */

export type SrcdocOptions = {
  /** When true, remote (https) images are permitted by the CSP. */
  readonly allowRemote?: boolean;
};

export const buildCsp = (allowRemote: boolean): string => {
  const img = allowRemote ? 'img-src data: https:;' : 'img-src data:;';
  return `default-src 'none'; ${img} style-src 'unsafe-inline'; font-src data:;`;
};

export const buildSrcdoc = (bodyHtml: string, options: SrcdocOptions = {}): string => {
  const csp = buildCsp(options.allowRemote === true);
  return [
    '<!doctype html><html><head>',
    '<meta charset="utf-8">',
    `<meta http-equiv="Content-Security-Policy" content="${csp}">`,
    '<base target="_blank">',
    // Emails assume a light canvas; force white so their dark text stays legible
    // regardless of the host app's theme.
    '<style>html,body{background:#fff;color:#111}body{font:14px/1.5 system-ui,sans-serif;margin:8px}img{max-width:100%;height:auto}a{color:#0b6bcb}</style>',
    '</head><body>',
    bodyHtml,
    '</body></html>',
  ].join('');
};

/** Human label for the remote-content banner. */
export const remoteBlockedLabel = (count: number): string =>
  `${count} remote ${count === 1 ? 'resource' : 'resources'} blocked`;
