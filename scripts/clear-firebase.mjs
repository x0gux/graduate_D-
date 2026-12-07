/**
 * Firestore 전체 초기화 스크립트 (목데이터/테스트 데이터 정리)
 *
 * 사용법:  node scripts/clear-firebase.mjs
 *
 * schools / memories / likes / userStats / users 의 모든 문서를 삭제한다.
 * 규칙에서 delete: if true (TODO(auth) — 전체 초기화용) 상태여야 동작한다.
 */
import { readFileSync } from "node:fs";
import { initializeApp } from "firebase/app";
import {
  collection,
  deleteDoc,
  getDocs,
  getFirestore,
  writeBatch,
} from "firebase/firestore";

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

const COLLECTIONS = ["schools", "memories", "likes", "userStats", "users"];

async function main() {
  for (const name of COLLECTIONS) {
    const snapshot = await getDocs(collection(db, name));
    if (snapshot.empty) {
      console.log(`- ${name}: 비어 있음`);
      continue;
    }

    let batch = writeBatch(db);
    let pending = 0;
    let deleted = 0;

    for (const document of snapshot.docs) {
      batch.delete(document.ref);
      pending += 1;
      if (pending === 400) {
        await batch.commit();
        deleted += pending;
        batch = writeBatch(db);
        pending = 0;
      }
    }
    if (pending > 0) {
      await batch.commit();
      deleted += pending;
    }

    console.log(`✔ ${name}: ${deleted}개 삭제`);
  }

  console.log("\n초기화 완료 — 빈 데이터베이스 상태입니다.");
}

main().catch((error) => {
  console.error("\n✖ 초기화 실패:", error.code ?? error.message);
  if (error.code === "permission-denied") {
    console.error(
      "→ 규칙에 delete 허용이 없습니다. firestore.rules 전체를 콘솔에 다시 게시하세요.",
    );
  }
  process.exit(1);
});
