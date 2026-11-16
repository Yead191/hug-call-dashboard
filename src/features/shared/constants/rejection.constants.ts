export interface RejectionPreset {
  id: string;
  label: string;
  defaultNote: string;
}

export const DOCUMENT_REJECTION_PRESETS: RejectionPreset[] = [
  {
    id: "blurry",
    label: "Blurry or Illegible Image",
    defaultNote: "Document photo is blurry, cropped, or text details cannot be clearly verified.",
  },
  {
    id: "expired",
    label: "Expired Government Document",
    defaultNote: "The submitted NID or passport is expired and cannot be accepted.",
  },
  {
    id: "mismatch",
    label: "Name or Identity Mismatch",
    defaultNote: "The name or photo on the document does not match the account holder.",
  },
  {
    id: "underage",
    label: "Underage Applicant (Below 18)",
    defaultNote: "Applicant is under 18 years of age. Platform policy strictly requires 18+.",
  },
  {
    id: "invalid_type",
    label: "Invalid Document Type",
    defaultNote: "Please upload a clear official National ID card or International Passport photo.",
  },
  {
    id: "other",
    label: "Other (Custom Reason)",
    defaultNote: "",
  },
];
