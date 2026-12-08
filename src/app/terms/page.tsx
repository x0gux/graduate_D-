"use client";

import { LegalScreen } from "@/components/legal/LegalScreen";
import { TERMS_DOCUMENT } from "@/components/legal/content";

export default function TermsPage() {
  return <LegalScreen document={TERMS_DOCUMENT} />;
}
