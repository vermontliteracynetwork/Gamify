import { describe, expect, it } from 'vitest';
import { TEMPLATES, emailCheck, launchEmails, renderEmailHtml, type EmailDraft } from './email';

const draft = (over: Partial<EmailDraft> = {}): EmailDraft => ({ id: 'e1', name: 'x', list: 'all', sendAt: '2027-01-05T06:30', status: 'draft', by: 'team', ...TEMPLATES[1].make(), ...over });

describe('marketing emails', () => {
  it('drafts the 4 launch-week emails on days 1, 3, 6 and 7', () => {
    const e = launchEmails('2027-01-05');
    expect(e.map((x) => x.sendAt.slice(0, 10))).toEqual(['2027-01-05', '2027-01-07', '2027-01-10', '2027-01-11']);
    expect(e.every((x) => x.status === 'needs-ok')).toBe(true);
  });
  it('every template passes the automatic checks', () => {
    for (const tp of TEMPLATES) expect(emailCheck(draft({ ...tp.make() }))).toEqual([]);
  });
  it('asks for one button, a subject, picture descriptions and no other brands', () => {
    const d = draft();
    expect(emailCheck({ ...d, subject: '' })).toContain('Needs a subject line.');
    expect(emailCheck({ ...d, blocks: d.blocks.filter((b) => b.kind !== 'button') }).join()).toMatch(/one button/);
    expect(emailCheck({ ...d, blocks: [...d.blocks, { id: 'i', kind: 'image' }] }).join()).toMatch(/description/);
    expect(emailCheck({ ...d, subject: 'Better than Kahoot' }).join()).toMatch(/kahoot/);
  });
  it('renders email-safe HTML with an unsubscribe link and the mailing address', () => {
    const html = renderEmailHtml(draft({ subject: 'A <b> test' }), 'PO Box 1, Burlington VT');
    expect(html).toContain('Unsubscribe');
    expect(html).toContain('PO Box 1, Burlington VT');
    expect(html).toContain('A &lt;b&gt; test');
    expect(html).not.toMatch(/<script/i);
  });
});
