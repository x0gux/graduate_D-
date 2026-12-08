"use client";

import styled from "styled-components";
import type { Memory } from "@/lib/types";

type AlbumDetailViewProps = {
  memory: Memory | undefined;
  totalCount: number;
  detailIndex: number;
  onChange: (nextIndex: number) => void;
  likedByMe: boolean;
  likeCount: number;
  onToggleLike: () => void;
  onReport: () => void;
};

const PhotoBox = styled.div`
  position: relative;
  width: 100%;
  height: 264px;
  background: rgba(32, 32, 32, 0.5);

  > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const ArrowButton = styled.button<{ $direction: "left" | "right" }>`
  position: absolute;
  top: 50%;
  left: ${({ $direction }) => ($direction === "left" ? "3px" : "auto")};
  right: ${({ $direction }) => ($direction === "right" ? "2px" : "auto")};
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  opacity: 0.85;
  transform: translateY(-50%);
  filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.7));

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }

  &:hover:not(:disabled) {
    opacity: 1;
  }

  img {
    width: 20px;
    height: 20px;
    max-width: none;
    transform: rotate(${({ $direction }) => ($direction === "left" ? "90deg" : "-90deg")});
  }
`;

const LikeButton = styled.button<{ $liked: boolean }>`
  position: absolute;
  top: 10px;
  right: 10px;
  display: flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 11px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  transition: transform 120ms ease;

  &:active {
    transform: scale(0.92);
  }

  svg {
    width: 15px;
    height: 15px;
  }

  svg path {
    fill: ${({ $liked }) => ($liked ? "#ff5e7a" : "none")};
    stroke: ${({ $liked }) => ($liked ? "#ff5e7a" : "#ffffff")};
    stroke-width: 2;
  }
`;

const ReportButton = styled.button`
  position: absolute;
  top: 10px;
  left: 10px;
  display: flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 11px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  transition: transform 120ms ease;

  &:active {
    transform: scale(0.92);
  }

  svg {
    width: 13px;
    height: 13px;
  }

  svg path {
    fill: none;
    stroke: rgba(255, 255, 255, 0.9);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
`;

const ReportLabel = styled.span`
  color: rgba(255, 255, 255, 0.9);
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
  font-weight: 700;
  letter-spacing: -0.02em;
`;

const LikeCount = styled.span`
  color: rgba(255, 255, 255, 0.95);
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
  font-weight: 700;
  letter-spacing: -0.02em;
`;

const Provider = styled.p`
  margin: 8px 5.1% 0;
  color: ${({ theme }) => theme.colors.sub};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -0.02em;
  text-align: right;
`;

const CaptionBox = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 140px;
  margin: 10px 5.1% 24px;
  overflow: auto;
  padding: 20px 30px;
  border: 1px solid ${({ theme }) => theme.colors.border2};
  border-radius: 26px;
  color: ${({ theme }) => theme.colors.sub};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.5;
  text-align: center;
  white-space: pre-wrap;
  word-break: keep-all;
`;

export function AlbumDetailView({
  memory,
  totalCount,
  detailIndex,
  onChange,
  likedByMe,
  likeCount,
  onToggleLike,
  onReport,
}: AlbumDetailViewProps) {
  if (!memory) return null;

  const goTo = (offset: number) => {
    const next = ((detailIndex + offset) % totalCount + totalCount) % totalCount;
    onChange(next);
  };

  return (
    <>
      <PhotoBox>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={memory.src} alt={memory.caption || "졸업 추억 사진"} />
        <ReportButton
          type="button"
          onClick={onReport}
          aria-label="이 사진 신고하기"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
            <path d="M4 22v-7" />
          </svg>
          <ReportLabel>신고</ReportLabel>
        </ReportButton>
        <LikeButton
          type="button"
          $liked={likedByMe}
          onClick={onToggleLike}
          aria-pressed={likedByMe}
          aria-label={likedByMe ? "좋아요 취소" : "좋아요"}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          <LikeCount>{likeCount}</LikeCount>
        </LikeButton>
        <ArrowButton
          type="button"
          $direction="left"
          onClick={() => goTo(-1)}
          aria-label="이전 사진"
          disabled={totalCount < 2}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/icon-chevron.svg" alt="" />
        </ArrowButton>
        <ArrowButton
          type="button"
          $direction="right"
          onClick={() => goTo(1)}
          aria-label="다음 사진"
          disabled={totalCount < 2}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/icon-chevron.svg" alt="" />
        </ArrowButton>
      </PhotoBox>
      <Provider>제공자 : {memory.contributor}</Provider>
      <CaptionBox>{memory.caption}</CaptionBox>
    </>
  );
}
