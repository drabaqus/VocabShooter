import { expect, it } from 'vitest';
import { bundledLocaleSources } from '../../src/content/bundled';
import { mailLink } from '../../src/services/mailLink';

it('keeps spaces, lines and special signs of a letter', () => {
  const link = mailLink('a@b.fi', 'سلام & خوبی؟', 'one two\nthree');
  expect(link).toContain('body=one%20two%0D%0Athree');
  const params = new URL(link).searchParams;
  expect([params.get('subject'), params.get('body')]).toEqual(['سلام & خوبی؟', 'one two\r\nthree']);
  expect(mailLink('a@b.fi')).toBe('mailto:a@b.fi');
});

it('the letter stays short enough for mail apps in every locale', () => {
  for (const source of Object.values(bundledLocaleSources)) {
    const { strings } = source as { strings: Record<string, string> };
    const link = mailLink('someone@example.com', strings['feedback.subject'], strings['feedback.letter']);
    expect(link.length).toBeLessThan(1900);
  }
});
