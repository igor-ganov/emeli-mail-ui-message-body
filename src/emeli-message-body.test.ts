import { expect, fixture, html, oneEvent } from '@open-wc/testing';
import './emeli-message-body.js';
import type { EmeliMessageBody } from './emeli-message-body.js';

const mount = (props: Partial<EmeliMessageBody> = {}) =>
  fixture<EmeliMessageBody>(html`
    <emeli-message-body
      .html=${props.html ?? '<p>Hello</p>'}
      .blockedRemote=${props.blockedRemote ?? 0}
      .allowRemote=${props.allowRemote ?? false}
    ></emeli-message-body>
  `);

const frameOf = (el: EmeliMessageBody) =>
  el.shadowRoot?.querySelector('iframe[part="frame"]') as HTMLIFrameElement;

describe('emeli-message-body', () => {
  it('renders a sandboxed iframe without scripts or same-origin', async () => {
    const el = await mount();
    const frame = frameOf(el);
    const sandbox = frame.getAttribute('sandbox') ?? '';
    expect(sandbox).to.not.contain('allow-scripts');
    expect(sandbox).to.not.contain('allow-same-origin');
  });

  it('embeds the sanitized body inside a CSP document', async () => {
    const el = await mount({ html: '<p>Secret note</p>' });
    const srcdoc = frameOf(el).getAttribute('srcdoc') ?? '';
    expect(srcdoc).to.contain('Content-Security-Policy');
    expect(srcdoc).to.contain("default-src 'none'");
    expect(srcdoc).to.contain('Secret note');
  });

  it('shows the banner only when remote content was blocked', async () => {
    const none = await mount({ blockedRemote: 0 });
    expect(none.shadowRoot?.querySelector('[part="banner"]')).to.equal(null);
    const blocked = await mount({ blockedRemote: 2 });
    expect(blocked.shadowRoot?.querySelector('[part="banner"]')?.textContent).to.contain('2 remote');
  });

  it('emits emeli-load-remote when the user consents', async () => {
    const el = await mount({ blockedRemote: 1 });
    const button = el.shadowRoot?.querySelector('button[part="banner-action"]') as HTMLButtonElement;
    setTimeout(() => button.click());
    await oneEvent(el, 'emeli-load-remote');
    expect(button).to.exist;
  });

  it('permits https images in the CSP once remote is allowed', async () => {
    const el = await mount({ allowRemote: true });
    const srcdoc = frameOf(el).getAttribute('srcdoc') ?? '';
    expect(srcdoc).to.contain('img-src data: https:;');
  });
});
