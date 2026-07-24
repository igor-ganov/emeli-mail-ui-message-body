import { LitElement, html, css, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { buildSrcdoc, remoteBlockedLabel } from './lib/srcdoc.js';

/**
 * `<emeli-message-body>` — renders an **already-sanitized** email body inside a
 * sandboxed iframe. Sanitization is a separate concern (`@emeli/sanitize`); this
 * component owns the isolation: the iframe carries neither `allow-scripts` nor
 * `allow-same-origin`, and the document sets a strict CSP.
 *
 * When remote content was blocked, a banner offers to load it; consent is
 * surfaced as an event so the host can re-sanitize with `allowRemote`.
 *
 * @fires emeli-load-remote the user asked to load remote content
 * @csspart banner        the "remote blocked" bar
 * @csspart banner-action the load button
 * @csspart frame         the sandboxed iframe
 */
@customElement('emeli-message-body')
export class EmeliMessageBody extends LitElement {
  static override styles = css`
    :host {
      display: block;
    }
    iframe[part='frame'] {
      display: block;
      width: 100%;
      border: 0;
      min-height: 12rem;
    }
    button[part='banner-action'] {
      all: unset;
      cursor: pointer;
    }
  `;

  /** Already-sanitized body HTML. */
  @property({ type: String })
  html = '';

  /** Count of remote resources the sanitizer blocked (for the banner). */
  @property({ type: Number })
  blockedRemote = 0;

  /** Whether remote content is currently permitted (affects the CSP). */
  @property({ type: Boolean })
  allowRemote = false;

  private requestRemote = (): void => {
    this.dispatchEvent(new CustomEvent('emeli-load-remote', { bubbles: true, composed: true }));
  };

  override render() {
    const showBanner = this.blockedRemote > 0 && !this.allowRemote;
    const doc = buildSrcdoc(this.html, { allowRemote: this.allowRemote });
    return html`
      ${showBanner
        ? html`<div part="banner">
            <span part="banner-text">${remoteBlockedLabel(this.blockedRemote)}</span>
            <button part="banner-action" type="button" @click=${this.requestRemote}>
              Load remote content
            </button>
          </div>`
        : nothing}
      <iframe
        part="frame"
        title="Message body"
        sandbox="allow-popups allow-popups-to-escape-sandbox"
        referrerpolicy="no-referrer"
        .srcdoc=${doc}
      ></iframe>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'emeli-message-body': EmeliMessageBody;
  }
}
