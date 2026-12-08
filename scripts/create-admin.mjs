/**
 * 관리자 계정 생성 스크립트
 *
 * 사용법:  node scripts/create-admin.mjs
 *
 * users/admin 문서를 생성한다 (loginId: admin / role: admin).
 * 로그인은 앱의 /my 로그인 폼에서 진행하고, 관리자 계정으로 로그인하면
 * MY > 관리자 페이지(/admin)에서 신고내역을 관리할 수 있다.
 */
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { initializeApp } from "firebase/app";
import {
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

const ADMIN_LOGIN_ID = "admin";
const ADMIN_PW = "Xogus486!!";
const ADMIN_NICKNAME = "관리자";
const ADMIN_DOC_ID = "admin";

const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split("\n")
    .filter((line) => line.trim() && !line.startsWith("#"))
    .map((line) => {
      const index = line.indexOf("=");
      return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
    }),
);

const app = initializeApp({
  apiKey: env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.NEXT_PUBLIC_FIREBASE_APP_ID,
});
const db = getFirestore(app);

/** src/lib/session.tsx 의 hashPassword 와 동일한 방식 */
function hashPassword(loginId, pw) {
  return createHash("sha256").update(`gradmap:${loginId}:${pw}`).digest("hex");
}

async function main() {
  const reference = doc(db, "users", ADMIN_DOC_ID);
  const snapshot = await getDoc(reference);

  if (snapshot.exists()) {
    const data = snapshot.data();
    if (data.role === "admin") {
      console.log("✔ 관리자 계정이 이미 존재합니다 — users/admin");
      console.log(`  loginId: ${data.loginId ?? "(없음)"}`);
      return;
    }
    console.log(
      `⚠ users/admin 문서가 이미 존재하지만 관리자 계정이 아닙니다 (loginId: ${data.loginId ?? "(없음)"}).`,
    );
    console.log("  Firebase 콘솔에서 해당 문서를 삭제한 뒤 다시 실행해주세요.");
    process.exit(1);
  }

  await setDoc(reference, {
    nickname: ADMIN_NICKNAME,
    loginId: ADMIN_LOGIN_ID,
    pwHash: hashPassword(ADMIN_LOGIN_ID, ADMIN_PW),
    schoolId: null,
    role: "admin",
    createdAt: serverTimestamp(),
  });

  console.log("✔ 관리자 계정이 생성되었습니다 — users/admin");
  console.log(`  loginId: ${ADMIN_LOGIN_ID}`);
  console.log(`  password: ${ADMIN_PW}`);
  console.log("  → /my 에서 로그인하면 MY > 관리자 페이지(/admin)에 접근할 수 있어요.");
  process.exit(0); // Firebase SDK가 연결을 유지하므로 명시적으로 종료
}

main().catch((error) => {
  console.error("\n✖ 관리자 계정 생성 실패:", error.code ?? error.message);
  if (error.code === "permission-denied") {
    console.error(
      "→ 규칙이 users 생성을 허용하지 않습니다. firestore.rules를 콘솔에 다시 게시하세요.",
    );
  }
  process.exit(1);
});
