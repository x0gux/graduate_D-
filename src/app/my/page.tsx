"use client";

import { AuthScreen } from "@/components/my/AuthScreen";
import { ProfileScreen } from "@/components/my/ProfileScreen";
import { useSession } from "@/lib/session";

export default function MyPage() {
  const { user } = useSession();
  return user ? <ProfileScreen /> : <AuthScreen />;
}
