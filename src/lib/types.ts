export type SchoolKind = "고등학교" | "중학교" | "초등학교";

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
  /** 학교 추가 즉시 오픈되므로 항상 true */
  isOpen: boolean;
  lat: number;
  lng: number;
  collectRate: number;
  collected: number;
  total: number;
  participants: number;
  hearts: number;
  /** 랭킹 지표: 쌓인 추억 수 */
  memoryCount: number;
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
  /** users/{uid}.role === "admin" — 관리자 페이지 접근 권한 */
  isAdmin: boolean;
};

/** 사진 신고 처리 상태 */
export type ReportStatus = "pending" | "resolved";

/** 사진 신고 처리 결과 (관리자가 내린 조치) */
export type ReportAction = "removed" | "dismissed";

/** 사진 신고 사유 — 신고 시트에서 선택하는 값 */
export const REPORT_REASONS = [
  "부적절한 사진이에요",
  "개인정보(얼굴 등)가 노출돼요",
  "저작권을 침해했어요",
  "스팸·홍보예요",
  "기타",
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number];

/**
 * 사진 신고 (reports/{memoryId}__{uid})
 * 관리자 페이지(/admin)에서 신고내역을 조회·처리한다.
 */
export type Report = {
  id: string;
  /** 신고 대상 사진 (memories 문서 ID) */
  memoryId: string;
  /** 목록에서 바로 보여주기 위해 신고 시점에 복사해 둔 사진 정보 */
  memorySrc: string;
  memoryCaption: string;
  memoryContributor: string;
  memoryPosterUid: string;
  schoolId: string;
  schoolName: string;
  reason: string;
  detail: string;
  /** 신고자 */
  uid: string;
  reporterNickname: string;
  status: ReportStatus;
  /** 처리 완료 시 관리자가 내린 조치 */
  handledAction: ReportAction | null;
  createdAt: Date | null;
  handledAt: Date | null;
};

/** 1000 이상 숫자를 Figma 표기(1.2K)처럼 포맷한다 */
export function formatCount(value: number): string {
  if (value >= 1000) {
    const k = Math.round(value / 100) / 10;
    return `${Number.isInteger(k) ? k : k.toFixed(1)}K`;
  }
  return String(value);
}
