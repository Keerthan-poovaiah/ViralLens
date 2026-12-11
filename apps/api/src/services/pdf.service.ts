
import { readFile } from "fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

const pdf = require("pdf-parse") as (
  data: Buffer
) => Promise<{ text: string }>;

export const extractPdfText = async (
  filePath: string
): Promise<string> => {
  const fileBuffer = await readFile(filePath);
  const result = await pdf(fileBuffer);

  const extractedText = result.text.trim();

  if (!extractedText) {
    throw new Error(
      "No readable text found in PDF. It may be scanned or image-based."
    );
  }

  return extractedText;
};
