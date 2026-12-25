import { expect, it, vi } from 'vitest';
import { WebHapticsService } from '../../src/services/HapticsService';

it('passes a pulse on to the device', () => {
  const vibrate = vi.fn(() => true);
  const haptics = new WebHapticsService({ vibrate });
  haptics.pulse(12);
  expect(haptics.isAvailable).toBe(true);
  expect(vibrate).toHaveBeenCalledWith(12);
});

it('stays quiet on a device that cannot vibrate', () => {
  const haptics = new WebHapticsService({});
  expect(haptics.isAvailable).toBe(false);
  expect(() => haptics.pulse(12)).not.toThrow();
});
