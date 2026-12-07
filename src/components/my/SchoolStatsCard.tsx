"use client";

import styled from "styled-components";
import { COLLECT_GOAL, type School } from "@/lib/types";

type SchoolStatsCardProps = {
  school: School;
  contribution: number;
};

const Stats = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  height: 100%;
`;

const Meta = styled.div`
  flex: 1;
  min-width: 0;
`;

const SchoolName = styled.p`
  overflow: hidden;
  color: ${({ theme }) => theme.colors.muted};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(13px, 3.82vw, 15px);
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.5;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Neeun = styled.span`
  font-size: 11px;
`;

const Track = styled.div`
  width: min(100%, 166px);
  height: 6px;
  margin-top: 6px;
  overflow: hidden;
  border-radius: 3px;
  background: ${({ theme }) => theme.colors.border};
`;

const TrackFill = styled.span<{ $percent: number }>`
  display: block;
  width: ${({ $percent }) => $percent}%;
  height: 100%;
  border-radius: 3px;
  background: ${({ theme }) => theme.colors.accent};
`;

const Caption = styled.p`
  margin-top: 5px;
  color: ${({ theme }) => theme.colors.muted3};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 1.2;
  white-space: nowrap;
`;

const Contribution = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  margin-top: 22px;
`;

const ContributionLabel = styled.span`
  color: ${({ theme }) => theme.colors.muted};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(13px, 3.82vw, 15px);
  font-weight: 400;
  letter-spacing: -0.02em;
  white-space: nowrap;
`;

const ContributionValue = styled.span`
  color: ${({ theme }) => theme.colors.muted};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 32px;
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1;
`;

export function SchoolStatsCard({ school, contribution }: SchoolStatsCardProps) {
  return (
    <Stats>
      <Meta>
        <SchoolName>
          {school.name}
          <Neeun>는</Neeun>
        </SchoolName>
        <Track aria-hidden="true">
          <TrackFill $percent={Math.min(school.collectRate, COLLECT_GOAL)} />
        </Track>
        <Caption>
          수집률 {Math.min(school.collectRate, COLLECT_GOAL)}% ·{" "}
          {school.collected}/{COLLECT_GOAL}
        </Caption>
      </Meta>
      <Contribution>
        <ContributionLabel>중에 내 기여</ContributionLabel>
        <ContributionValue>{contribution}</ContributionValue>
      </Contribution>
    </Stats>
  );
}
