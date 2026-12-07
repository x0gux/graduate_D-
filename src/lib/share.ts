import type { School } from "./types";

type ShareOutcome = "shared" | "copied" | "canceled";

export async function shareSchool(school: School): Promise<ShareOutcome> {
  const url = `${window.location.origin}/`;
  const data = {
    title: school.name,
    text: "졸업까지D-에서 우리 학교의 졸업 추억을 모아보세요",
    url,
  };

  if (typeof navigator.share === "function") {
    try {
      await navigator.share(data);
      return "shared";
    } catch {
      return "canceled";
    }
  }

  try {
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "canceled";
  }
}
