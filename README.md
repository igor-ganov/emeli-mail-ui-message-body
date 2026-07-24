# @emeli/ui-message-body

A **headless** sandboxed email-body renderer for
[Emeli-mail](https://github.com/igor-ganov/emeli-mail). It renders an
**already-sanitized** body inside an iframe that carries neither `allow-scripts`
nor `allow-same-origin`, under a strict Content-Security-Policy — so untrusted
email HTML never runs in the app.

Sanitization is a separate concern: run
[`@emeli/sanitize`](https://github.com/igor-ganov/emeli-mail-sanitize) first,
then hand the result here.

## Install

```sh
bun add @emeli/ui-message-body lit
```

## Use

```ts
import { sanitizeHtml } from '@emeli/sanitize';
import '@emeli/ui-message-body';

const { html, blockedRemote } = sanitizeHtml(rawEmailHtml);
const body = document.querySelector('emeli-message-body');
body.html = html;
body.blockedRemote = blockedRemote;

// consent flow
body.addEventListener('emeli-load-remote', () => {
  const shown = sanitizeHtml(rawEmailHtml, { allowRemote: true });
  body.html = shown.html;
  body.allowRemote = true;
});
```

## API

| Property | Type | Notes |
| --- | --- | --- |
| `html` | `string` | already-sanitized body HTML |
| `blockedRemote` | `number` | remote resources blocked (drives the banner) |
| `allowRemote` | `boolean` | loosens the CSP to permit https images |

| Event | When |
| --- | --- |
| `emeli-load-remote` | the user asked to load remote content |

Styling seams: `::part(banner)`, `::part(banner-action)`, `::part(frame)`.

## Isolation

- iframe `sandbox="allow-popups allow-popups-to-escape-sandbox"` — **no**
  `allow-scripts`, **no** `allow-same-origin`.
- CSP `default-src 'none'`; images `data:` only until `allowRemote`.
- `<base target="_blank">` and `referrerpolicy="no-referrer"`.

The document builder (`buildSrcdoc`, `buildCsp`) is pure and unit-tested.

## Develop

```sh
bun install
bunx playwright install chromium
bun run test        # srcdoc/CSP (bun) + component (web-test-runner)
bun run build
```

MIT © igor-ganov
