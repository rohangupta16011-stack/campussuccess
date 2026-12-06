// Google Apps Script Web App behind the contact form (see apps-script/README.md).
// The same URL receives form posts (doPost) and serves the token-protected leads feed (doGet).
export const GOOGLE_SHEETS_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbwaM8abW8kwBTCjK-1hbDHb61tYip9IF3AHKspy5l0dH1iDAO8lgIqb9yK-Wq5K9Ik7ew/exec";

export type Lead = {
  timestamp: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  interest: string;
  message: string;
  page: string;
};

export const INTEREST_LABELS: Record<string, string> = {
  corporate: "Corporate partnership",
  institution: "Institutional partnership",
  individual: "Courses / placement",
  other: "Something else",
};

export function interestLabel(code: string): string {
  return INTEREST_LABELS[code] || (code ? code : "Not given");
}
