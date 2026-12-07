/**
 * Firestore 데이터 확인용 — node scripts/inspect-firebase.mjs
 */
import { readFileSync } from "node:fs";
import { initializeApp } from "firebase/app";
import { collection, getDocs, getFirestore } from "firebase/firestore";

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
  projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: env.NEXT_PUBLIC_FIREBASE_APP_ID,
});
const db = getFirestore(app);

for (const name of ["schools", "memories", "users"]) {
  const snapshot = await getDocs(collection(db, name));
  console.log(`${name}: ${snapshot.size}개`);
  snapshot.docs.forEach((d) => {
    const data = d.data();
    if (name === "schools") {
      console.log(
        `  - ${d.id} | ${data.name} | (${data.lat}, ${data.lng}) open=${data.isOpen} req=${data.openRequests}/${data.openGoal} collected=${data.collected}`,
      );
    } else if (name === "memories") {
      console.log(
        `  - ${d.id} | ${data.caption} | posterUid=${data.posterUid}`,
      );
    } else {
      console.log(`  - ${d.id} | ${data.loginId} (${data.nickname})`);
    }
  });
}
process.exit(0);
