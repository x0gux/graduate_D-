import type { School } from "./types";

export type PodiumSchool = {
  rank: number;
  name: string;
  memories: number;
  /** Figma 기준 고정 바 높이 (TOP1 160 / TOP2 80 / TOP3 40) */
  barHeight: number;
  color: string;
};

export type RankingRow = {
  rank: number;
  name: string;
  memories: number;
};

const PODIUM_BARS = [
  { barHeight: 160, color: "#ff7700" },
  { barHeight: 80, color: "#fa8e3b" },
  { barHeight: 40, color: "#ffb277" },
];

/** 학교 문서(memoryCount)로 랭킹 포디엄 TOP3 + 리스트를 만든다 */
export function buildRanking(schools: School[]): {
  podium: PodiumSchool[];
  rows: RankingRow[];
} {
  const ranked = [...schools].sort((a, b) => b.memoryCount - a.memoryCount);

  const podium = ranked.slice(0, 3).map((school, index) => ({
    rank: index + 1,
    name: school.name,
    memories: school.memoryCount,
    barHeight: PODIUM_BARS[index]?.barHeight ?? 40,
    color: PODIUM_BARS[index]?.color ?? "#ffb277",
  }));

  const rows = ranked.slice(3).map((school, index) => ({
    rank: index + 4,
    name: school.name,
    memories: school.memoryCount,
  }));

  return { podium, rows };
}
