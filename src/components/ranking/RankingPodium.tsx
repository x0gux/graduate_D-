"use client";

import styled from "styled-components";
import type { PodiumSchool } from "@/lib/ranking";

type RankingPodiumProps = {
  schools: PodiumSchool[];
};

const Chart = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  height: 244px;
  margin-top: 18px;
  padding: 0 3.3% 0 4.3%;
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  width: clamp(74px, 21.9%, 96px);
  height: 100%;
  flex-shrink: 0;
`;

const SchoolName = styled.span`
  overflow: visible;
  margin-bottom: 8px;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(14px, 4.07vw, 16px);
  font-weight: 400;
  letter-spacing: -0.03em;
  line-height: 1.5;
  text-align: center;
  white-space: nowrap;
`;

const Bar = styled.div<{ $height: number; $color: string }>`
  width: 100%;
  height: ${({ $height }) => $height}px;
  flex-shrink: 0;
  border-radius: 10px;
  background: ${({ $color }) => $color};
`;

const TopLabel = styled.span`
  margin-top: 6px;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 16px;
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.3;
  white-space: nowrap;
`;

const MemoryCount = styled.span`
  margin-top: 3px;
  color: ${({ theme }) => theme.colors.muted};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: clamp(12px, 3.56vw, 14px);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.5;
  white-space: nowrap;
`;

export function RankingPodium({ schools }: RankingPodiumProps) {
  return (
    <Chart>
      {schools.map((school) => (
        <Column key={school.rank}>
          <SchoolName>{school.name}</SchoolName>
          <Bar
            $height={school.barHeight}
            $color={school.color}
            aria-hidden="true"
          />
          <TopLabel>TOP{school.rank}</TopLabel>
          <MemoryCount>{school.memories}명분의 추억</MemoryCount>
        </Column>
      ))}
    </Chart>
  );
}
