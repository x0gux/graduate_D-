import { getApps, initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

/**
 * Firebase 웹 SDK 초기화.
 *
 * 설정값은 .env.local 의 NEXT_PUBLIC_FIREBASE_* 변수로 주입된다.
 * (Firebase 웹 설정은 클라이언트에 노출되는 값이라 비밀번호가 아니지만,
 *  프로젝트 전환/배포 환경별 교체를 위해 env 로 관리한다.)
 */
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

/** HMR / 중복 초기화 방지를 위해 이미 생성된 앱을 재사용한다. */
export const firebaseApp = getApps()[0] ?? initializeApp(firebaseConfig);

/** Cloud Firestore 인스턴스 (학교/추억/좋아요/기여도 데이터) */
export const firestore = getFirestore(firebaseApp);

/**
 * Analytics는 브라우저에서만 동작한다 (SSR/prerender 시 no-op).
 * AppProviders가 마운트될 때 한 번 호출된다.
 */
export async function initAnalytics(): Promise<void> {
  if (typeof window === "undefined") return;
  const { getAnalytics, isSupported } = await import("firebase/analytics");
  if (await isSupported()) {
    getAnalytics(firebaseApp);
  }
}
