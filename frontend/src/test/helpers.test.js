import { describe, it, expect } from 'vitest';
import { cn } from '../utils/cn';
import { distanceKm, formatDate, BLOOD_GROUPS } from '../utils/helpers';

describe('cn (className combiner)', () => {
  it('joins truthy classes and drops falsy ones', () => {
    expect(cn('a', false && 'b', 'c', undefined, null)).toBe('a c');
  });
});

describe('distanceKm (haversine)', () => {
  it('returns 0 for identical points', () => {
    expect(distanceKm(19.076, 72.8777, 19.076, 72.8777)).toBe(0);
  });

  it('computes Mumbai → Pune ≈ 120 km', () => {
    const d = distanceKm(19.076, 72.8777, 18.5204, 73.8567);
    expect(d).toBeGreaterThan(100);
    expect(d).toBeLessThan(140);
  });
});

describe('formatDate', () => {
  it('formats an ISO date into a readable string', () => {
    const out = formatDate('2026-07-27T10:00:00Z');
    expect(out).toMatch(/2026/);
    expect(out).toMatch(/Jul/);
  });
});

describe('BLOOD_GROUPS', () => {
  it('contains all 8 groups', () => {
    expect(BLOOD_GROUPS).toHaveLength(8);
    expect(BLOOD_GROUPS).toContain('O+');
    expect(BLOOD_GROUPS).toContain('AB-');
  });
});
