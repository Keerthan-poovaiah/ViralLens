
const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 150;

export const splitIntoChunks = (text: string): string[] => {
  const normalizedText = text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .trim();

  if (!normalizedText) {
    throw new Error("Cannot create chunks from empty text");
  }

  const chunks: string[] = [];
  let start = 0;

  while (start < normalizedText.length) {
    let end = Math.min(start + CHUNK_SIZE, normalizedText.length);

    if (end < normalizedText.length) {
      // Try to end at a paragraph or sentence boundary.
      const boundary = normalizedText.lastIndexOf("\n", end);

      if (boundary > start + CHUNK_SIZE * 0.6) {
        end = boundary;
      } else {
        const sentenceBoundary = normalizedText.lastIndexOf(". ", end);

        if (sentenceBoundary > start + CHUNK_SIZE * 0.6) {
          end = sentenceBoundary + 1;
        }
      }
    }

    const chunk = normalizedText.slice(start, end).trim();

    if (chunk) {
      chunks.push(chunk);
    }

    if (end >= normalizedText.length) break;

    start = Math.max(end - CHUNK_OVERLAP, start + 1);
  }

  return chunks;
};
