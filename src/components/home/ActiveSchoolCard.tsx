"use client";

import styled, { keyframes } from "styled-components";
import { COLLECT_GOAL, formatCount, type School } from "@/lib/types";
import type { MapAnchor } from "./LeafletMap";

type ActiveSchoolCardProps = {
  school: School;
  /** 이 학교에 기여한 서로 다른 사용자 수 (실시간 memories에서 산출) */
  participants: number;
  anchor: MapAnchor | null;
  onOpen: (school: School) => void;
  onShare: (school: School) => void;
};

const cardIn = keyframes`
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
`;

const Card = styled.div`
  position: absolute;
  z-index: 12;
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: clamp(192px, 51.4%, 240px);
  max-width: calc(100% - 24px);
  padding: 13px 18px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.35);
  color: #1a1b1f;
  cursor: pointer;
  transform: translateX(-50%);
  animation: ${cardIn} 160ms ease-out;
`;

const ShareButton = styled.button`
  position: absolute;
  top: -14px;
  right: -8px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border: 2px solid #fff;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.accent};
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.28);

  img {
    width: 15px;
    height: 15px;
    max-width: none;
  }
`;

const Name = styled.h2`
  overflow: hidden;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 14px;
  font-weight: 400;
  letter-spacing: -0.03em;
  line-height: 1.5;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Stats = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  color: ${({ theme }) => theme.colors.muted3};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.5;
`;

const Hearts = styled.span`
  color: ${({ theme }) => theme.colors.pink};
`;

const ProgressTrack = styled.div`
  width: 100%;
  height: 6px;
  overflow: hidden;
  border-radius: 3px;
  background: rgba(26, 27, 31, 0.08);
`;

const ProgressFill = styled.span<{ $percent: number }>`
  display: block;
  width: ${({ $percent }) => $percent}%;
  height: 100%;
  border-radius: 3px;
  background: ${({ theme }) => theme.colors.accent};
`;

const ProgressLabel = styled.p`
  color: ${({ theme }) => theme.colors.muted3};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -0.06em;
  line-height: 1.2;
`;

export function ActiveSchoolCard({
  school,
  participants,
  anchor,
  onOpen,
  onShare,
}: ActiveSchoolCardProps) {
  const openAlbum = () => onOpen(school);
  const top = anchor ? `${anchor.y + 8}px` : "calc(41.23% + 39px)";
  const left = anchor
    ? `clamp(118px, ${anchor.x}px, calc(100% - 118px))`
    : "50%";

  return (
    <Card
      style={{ top, left }}
      role="button"
      tabIndex={0}
      onClick={openAlbum}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openAlbum();
        }
      }}
      aria-label={`${school.name} 사진첩 열기`}
    >
      <ShareButton
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onShare(school);
        }}
        aria-label="학교 공유하기"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/icon-share.svg" alt="" />
      </ShareButton>

      <Name>{school.name}</Name>
      <Stats>
        <span>{participants}명 참여</span>
        <Hearts>{formatCount(school.hearts)}</Hearts>
      </Stats>
      <ProgressTrack aria-hidden="true">
        <ProgressFill $percent={Math.min(school.collectRate, COLLECT_GOAL)} />
      </ProgressTrack>
      <ProgressLabel>
        수집률 {Math.min(school.collectRate, COLLECT_GOAL)}% ·{" "}
        {school.collected}/{COLLECT_GOAL}
      </ProgressLabel>
    </Card>
  );
}
