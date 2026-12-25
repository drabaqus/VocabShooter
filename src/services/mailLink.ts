/** Opens the player's mail app with a letter they can read and change before sending it. */
export function mailLink(to: string, subject = '', body = ''): string {
  // Not URLSearchParams: mail apps would show its plus signs instead of spaces.
  const parts = [['subject', subject], ['body', body.replaceAll('\n', '\r\n')]].filter(([, value]) => value !== '')
    .map(([key, value]) => `${key}=${encodeURIComponent(value ?? '')}`);
  return `mailto:${to}${parts.length > 0 ? `?${parts.join('&')}` : ''}`;
}
