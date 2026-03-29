import { describe, expect, it } from 'vitest';
import { t } from './i18n';

describe('i18n helper', () => {
  it('returns translated value for known keys', () => {
    expect(t('nav.dashboard', 'en')).toBe('Dashboard');
    expect(t('nav.dashboard', 'hi')).toBe('डैशबोर्ड');
  });

  it('falls back to key for unknown paths', () => {
    expect(t('unknown.path', 'en')).toBe('unknown.path');
  });
});
