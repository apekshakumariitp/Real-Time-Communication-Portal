import { MAX_MESSAGE_LENGTH } from "./constants";

export function sanitizeText(value) {
  if (typeof value !== "string") {
    return "";
  }

  const cleanText = value
    .replace(/[<>]/g, "")
    .trim();

  return cleanText.slice(0, MAX_MESSAGE_LENGTH);
}