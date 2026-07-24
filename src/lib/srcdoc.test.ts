import { describe, expect, it } from 'bun:test';
import { buildCsp, buildSrcdoc, remoteBlockedLabel } from './srcdoc.js';

describe('buildCsp', () => {
  it('denies everything by default and limits images to data:', () => {
    const csp = buildCsp(false);
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain('img-src data:;');
    expect(csp).not.toContain('https:');
  });
  it('permits https images when remote is allowed', () => {
    expect(buildCsp(true)).toContain('img-src data: https:;');
  });
});

describe('buildSrcdoc', () => {
  it('wraps the body with a CSP meta and base target', () => {
    const doc = buildSrcdoc('<p>hi</p>');
    expect(doc).toContain('<meta http-equiv="Content-Security-Policy"');
    expect(doc).toContain('<base target="_blank">');
    expect(doc).toContain('<p>hi</p>');
  });
  it('never enables scripting', () => {
    expect(buildSrcdoc('<p>hi</p>').toLowerCase()).not.toContain('script-src');
    expect(buildSrcdoc('<p>hi</p>')).toContain("default-src 'none'");
  });
});

describe('remoteBlockedLabel', () => {
  it('singular and plural', () => {
    expect(remoteBlockedLabel(1)).toBe('1 remote resource blocked');
    expect(remoteBlockedLabel(3)).toBe('3 remote resources blocked');
  });
});
