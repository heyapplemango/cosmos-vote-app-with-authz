import { formatDecimal } from './formatDecimal';

describe('formatDecimal', () => {
  it('should format integer numbers', () => {
    expect(formatDecimal('1000')).toBe('1,000');
    expect(formatDecimal('1000000')).toBe('1,000,000');
  });

  it('should format decimal numbers', () => {
    expect(formatDecimal('1000.1234')).toBe('1,000.1234');
    expect(formatDecimal('1000.123456')).toBe('1,000.1234');
  });

  it('should handle custom decimal places', () => {
    expect(formatDecimal('1000.123456', 2)).toBe('1,000.12');
    expect(formatDecimal('1000.123456', 6)).toBe('1,000.123456');
  });

  it('should handle numbers without decimal part', () => {
    expect(formatDecimal('1000')).toBe('1,000');
  });

  it('should return "Invalid Number" for non-numeric strings', () => {
    expect(formatDecimal('abc')).toBe('Invalid Number');
  });
});
