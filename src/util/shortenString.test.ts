import shortenString from './shortenString';

describe('shortenString', () => {
  it('should return the original string if it is shorter than or equal to firstChars + lastChars', () => {
    expect(shortenString('Hello World')).toBe('Hello World');
    expect(shortenString('Short')).toBe('Short');
  });

  it('should shorten a long string with default parameters', () => {
    const longString = '1234567890123456789012345678901234567890';
    expect(shortenString(longString)).toBe('123456789012345...67890');
  });

  it('should shorten a long string with custom parameters', () => {
    const longString = '1234567890123456789012345678901234567890';
    expect(shortenString(longString, 10, 3)).toBe('1234567890...890');
  });

  it('should handle strings exactly at the threshold length', () => {
    expect(shortenString('12345678901234567890', 15, 5)).toBe('12345678901234567890');
    expect(shortenString('123456789012345678901', 15, 5)).toBe('123456789012345...78901');
  });

  it('should handle empty strings', () => {
    expect(shortenString('')).toBe('');
  });

  it('should handle strings shorter than firstChars', () => {
    expect(shortenString('1234', 10, 5)).toBe('1234');
  });

  it('should handle strings with length equal to firstChars', () => {
    expect(shortenString('123456789012345', 15, 5)).toBe('123456789012345');
  });

  it('should handle cases where firstChars + lastChars is greater than string length', () => {
    expect(shortenString('1234567890', 15, 10)).toBe('1234567890');
  });

  it('should handle very long strings', () => {
    const veryLongString = 'a'.repeat(1000);
    expect(shortenString(veryLongString)).toBe('a'.repeat(15) + '...' + 'a'.repeat(5));
  });
});
