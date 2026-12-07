"use client";

import styled, { keyframes } from "styled-components";
import { OPEN_REQUEST_GOAL, type School } from "@/lib/types";
import type { MapAnchor } from "./LeafletMap";

type LockedSchoolCardProps = {
  school: School;
  anchor: MapAnchor | null;
  onRequest: (school: School) => void;
  /** 오픈 전에도 사진 기여 가능 — 기여 시트 열기 */
  onOpenUpload: () => void;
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
  gap: 9px;
  width: clamp(192px, 50.9%, 240px);
  max-width: calc(100% - 24px);
  padding: 12px 14px;
  border: 1px solid ${({ theme }) => theme.colors.line};
  border-radius: 14px;
  background: rgba(22, 23, 28, 0.92);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  transform: translateX(-50%);
  animation: ${cardIn} 160ms ease-out;
`;

const Head = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const Name = styled.span`
  overflow: hidden;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 13px;
  font-weight: 400;
  letter-spacing: -0.02em;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Status = styled.span`
  flex-shrink: 0;
  color: ${({ theme }) => theme.colors.text55};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
  font-weight: 500;
  letter-spacing: -0.02em;
`;

const Track = styled.div`
  width: 100%;
  height: 5px;
  overflow: hidden;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.14);
`;

const TrackFill = styled.span<{ $percent: number }>`
  display: block;
  width: ${({ $percent }) => $percent}%;
  height: 100%;
  border-radius: 3px;
  background: ${({ theme }) => theme.colors.accent};
  transition: width 200ms ease;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;

  > span {
    color: ${({ theme }) => theme.colors.text70};
    font-family: ${({ theme }) => theme.fonts.body};
    font-size: 11px;
    font-weight: 500;
    letter-spacing: -0.02em;
  }
`;

const RequestButton = styled.button`
  padding: 6px 12px;
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 11px;
  font-weight: 400;
  white-space: nowrap;
`;

const UploadButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  height: 32px;
  border: 1px solid ${({ theme }) => theme.colors.line};
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.05);
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 12px;
  font-weight: 400;

  &:hover {
    background: rgba(255, 255, 255, 0.09);
  }
`;

export function LockedSchoolCard({
  school,
  anchor,
  onRequest,
  onOpenUpload,
}: LockedSchoolCardProps) {
  // 목표치는 무조건 5로 고정
  const goal = OPEN_REQUEST_GOAL;
  const requests = school.openRequests;
  const top = anchor ? `${anchor.y + 8}px` : "calc(62.98% + 54px)";
  const left = anchor
    ? `clamp(112px, ${anchor.x}px, calc(100% - 112px))`
    : "clamp(112px, 31.8%, calc(100% - 112px))";

  return (
    <Card style={{ top, left }}>
      <Head>
        <Name>{school.name}</Name>
        <Status>오픈 대기</Status>
      </Head>
      <Track aria-hidden="true">
        <TrackFill $percent={(requests / goal) * 100} />
      </Track>
      <Row>
        <span>
          오픈 요청 {requests}/{goal}
        </span>
        <RequestButton type="button" onClick={() => onRequest(school)}>
          오픈 요청
        </RequestButton>
      </Row>
      <UploadButton type="button" onClick={onOpenUpload}>
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M6 1.8V10.2M1.8 6H10.2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
        사진 올리기
      </UploadButton>
    </Card>
  );
}
