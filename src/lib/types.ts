export type SchoolKind = "고등학교" | "중학교" | "초등학교";

/** 학교 오픈 요청 목표 — 무조건 3으로 고정 */
export const OPEN_REQUEST_GOAL = 3;

/** 수집률 분모 — 학교당 수집 목표 100장으로 고정 */
export const COLLECT_GOAL = 100;

export type School = {
  id: string;
  name: string;
  kind: SchoolKind;
  /** 추가 시 입력한 주소 (신규 학교만 존재) */
  address?: string;
  /** 홈 지도에 핀을 표시하는지 (랭킹 전용 학교는 false) */
  showOnMap: boolean;
  isOpen: boolean;
  lat: number;
  lng: number;
  /** 이 학교에 오픈 요청을 보낸 사용자 uid 목록 (학교당 1회 제한) */
  requestedBy?: string[];
  collectRate: number;
  collected: number;
  total: number;
  participants: number;
  hearts: number;
  /** 랭킹 지표: 쌓인 추억 수 */
  memoryCount: number;
  openRequests: number;
  openGoal: number | null;
};

export type Memory = {
  id: string;
  schoolId: string;
  /** 상세 보기용 이미지 URL (Cloudinary CDN 캐시) */
  src: string;
  /** 그리드 썸네일용 이미지 URL (Cloudinary eager 변환) */
  thumb: string;
  caption: string;
  contributor: string;
  /** 게시자 식별자 (실제 Auth 도입 전까지 mock uid) */
  posterUid: string;
  likeCount: number;
  likedByMe: boolean;
  postedByMe: boolean;
};

export type SessionUser = {
  nickname: string;
  schoolId: string | null;
};

/** 1000 이상 숫자를 Figma 표기(1.2K)처럼 포맷한다 */
export function formatCount(value: number): string {
  if (value >= 1000) {
    const k = Math.round(value / 100) / 10;
    return `${Number.isInteger(k) ? k : k.toFixed(1)}K`;
  }
  return String(value);
}
