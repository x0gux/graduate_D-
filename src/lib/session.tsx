"use client";

import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { firestore } from "./firebase";
import type { SessionUser } from "./types";

/**
 * users 컬렉션 기반 자체 인증 (Firebase Auth 도입 전 임시 구조)
 * - users/{docId}: { nickname, loginId, pwHash, schoolId, createdAt }
 * - 비밀번호는 평문 저장을 피하기 위해 SHA-256(loginId + pw + salt)로 해싱한다
 * - TODO(auth): Firebase Auth(#1) 도입 시 이 프로바이더를 교체하고
 *   users 읽기 규칙(pwHash 노출)을 서버 라우트로 이관한다
 */

type SessionContextValue = {
  user: SessionUser | null;
  /** users/{docId} — 좋아요/기여/게시 데이터의 소유자 식별자 */
  uid: string | null;
  login: (input: { loginId: string; pw: string }) => Promise<void>;
  signup: (input: {
    nickname: string;
    loginId: string;
    pw: string;
  }) => Promise<void>;
  setSchoolId: (schoolId: string) => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

async function hashPassword(loginId: string, pw: string): Promise<string> {
  const bytes = new TextEncoder().encode(`gradmap:${loginId}:${pw}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function findUserByLoginId(loginId: string) {
  const snap = await getDocs(
    query(
      collection(firestore, "users"),
      where("loginId", "==", loginId),
      limit(1),
    ),
  );
  return snap.docs[0] ?? null;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  // 로그인 세션은 의도적으로 메모리만 유지 (새로고침 시 로그아웃 상태)
  const [user, setUser] = useState<SessionUser | null>(null);
  const [uid, setUid] = useState<string | null>(null);

  const login = useCallback(
    async ({ loginId, pw }: { loginId: string; pw: string }) => {
      const trimmedId = loginId.trim();
      const snapshot = await findUserByLoginId(trimmedId);
      if (!snapshot) throw new Error("일치하는 계정이 없어요");

      const data = snapshot.data();
      const pwHash = await hashPassword(trimmedId, pw);
      if (data.pwHash !== pwHash) throw new Error("비밀번호가 틀렸어요");

      setUid(snapshot.id);
      setUser({
        nickname: data.nickname ?? "",
        schoolId: data.schoolId ?? null,
        isAdmin: data.role === "admin",
      });
    },
    [],
  );

  const signup = useCallback(
    async ({
      nickname,
      loginId,
      pw,
    }: {
      nickname: string;
      loginId: string;
      pw: string;
    }) => {
      const trimmedId = loginId.trim();
      if (await findUserByLoginId(trimmedId)) {
        throw new Error("이미 사용 중인 ID예요");
      }

      const reference = await addDoc(collection(firestore, "users"), {
        nickname: nickname.trim(),
        loginId: trimmedId,
        pwHash: await hashPassword(trimmedId, pw),
        schoolId: null,
        createdAt: serverTimestamp(),
      });

      setUid(reference.id);
      setUser({ nickname: nickname.trim(), schoolId: null, isAdmin: false });
    },
    [],
  );

  const setSchoolId = useCallback(
    (schoolId: string) => {
      setUser((prev) => (prev ? { ...prev, schoolId } : prev));
      // 기여로 학교가 지정되면 users 문서에도 영속화
      if (uid) {
        updateDoc(doc(firestore, "users", uid), { schoolId }).catch(
          (error) => console.error("[gradmap/session]", error),
        );
      }
    },
    [uid],
  );

  const value = useMemo<SessionContextValue>(
    () => ({ user, uid, login, signup, setSchoolId }),
    [user, uid, login, signup, setSchoolId],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used inside SessionProvider");
  }
  return context;
}
