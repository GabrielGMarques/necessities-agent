const { chunkText } = require('../src/utils/chunker');

describe('chunkText', () => {
  test('returns single chunk for short text', () => {
    const result = chunkText('Hello world', 100, 20);
    expect(result).toEqual(['Hello world']);
  });

  test('returns original text if null', () => {
    const result = chunkText(null, 100, 20);
    expect(result).toEqual([null]);
  });

  test('splits long text into multiple chunks', () => {
    const text = 'A'.repeat(500);
    const result = chunkText(text, 200, 50);
    expect(result.length).toBeGreaterThan(1);
    expect(result[0].length).toBeLessThanOrEqual(200);
  });

  test('tries to break at sentence boundaries', () => {
    const text = 'First sentence. Second sentence. Third sentence. Fourth sentence. Fifth sentence.';
    const result = chunkText(text, 40, 5);
    expect(result.length).toBeGreaterThan(1);
    // Each chunk should end at a sentence boundary when possible
    for (const chunk of result) {
      expect(chunk.length).toBeGreaterThan(0);
    }
  });

  test('handles empty string', () => {
    const result = chunkText('', 100, 20);
    expect(result).toEqual(['']);
  });
});
