"use client";

import { LegalScreen } from "@/components/legal/LegalScreen";
import { PRIVACY_DOCUMENT } from "@/components/legal/content";

export default function PrivacyPage() {
  return <LegalScreen document={PRIVACY_DOCUMENT} />;
}
