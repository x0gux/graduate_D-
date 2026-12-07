import type { School } from "./types";

/**
 * 학교 이름 검색 — 띄어쓰기를 전부 제거한 뒤 포함 여부로 매칭한다.
 * 한 글자 입력마다 즉시 필터링되며, 입력값이 이름의 앞쪽에 나올수록 먼저 노출된다.
 */
export function normalizeSchoolName(name: string): string {
  return name.replace(/\s+/g, "");
}

export function searchSchools(
  schools: School[],
  rawQuery: string,
  limit = 8,
): School[] {
  const query = normalizeSchoolName(rawQuery.trim());
  if (!query) return [];

  return schools
    .map((school) => ({
      school,
      matchIndex: normalizeSchoolName(school.name).indexOf(query),
    }))
    .filter((entry) => entry.matchIndex >= 0)
    .sort(
      (a, b) =>
        a.matchIndex - b.matchIndex ||
        a.school.name.localeCompare(b.school.name, "ko"),
    )
    .slice(0, limit)
    .map((entry) => entry.school);
}
