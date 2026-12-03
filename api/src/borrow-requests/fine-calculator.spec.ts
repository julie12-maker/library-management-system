import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const due = new Date('2026-12-10T12:00:00Z');

  it('returns 0 for an on-time return', () => {
    expect(calculateFine(due, new Date('2026-12-09T12:00:00Z'), 10)).toBe(0);
  });

  it('returns 0 when returned exactly on the due date', () => {
    expect(calculateFine(due, due, 10)).toBe(0);
  });

  it('charges per started day for a late return', () => {
    expect(calculateFine(due, new Date('2026-12-13T12:00:00Z'), 10)).toBe(30);
  });

  it('rounds a partly late day up to a full day', () => {
    expect(calculateFine(due, new Date('2026-12-10T18:00:00Z'), 10)).toBe(10);
  });
});
