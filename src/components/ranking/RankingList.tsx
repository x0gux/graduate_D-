"use client";

import styled from "styled-components";
import type { RankingRow } from "@/lib/ranking";

type RankingListProps = {
  rows: RankingRow[];
};

const List = styled.ol`
  margin-top: 13px;
`;

const Row = styled.li`
  position: relative;
  height: 45px;
  margin-bottom: 14px;
`;

const RankLabel = styled.span`
  position: absolute;
  top: 50%;
  left: 0;
  width: 18.1%;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 16px;
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.3;
  text-align: center;
  transform: translateY(-50%);
  white-space: nowrap;
`;

const RowCard = styled.div`
  position: absolute;
  top: 0;
  right: 3.3%;
  left: 22.4%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  height: 45px;
  padding: 0 12px 0 16px;
  border: 1px solid ${({ theme }) => theme.colors.border2};
  border-radius: 13px;
  background: ${({ theme }) => theme.colors.surface2};
`;

const RowName = styled.span`
  overflow: hidden;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(14px, 4.07vw, 16px);
  font-weight: 400;
  letter-spacing: -0.03em;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const RowMemories = styled.span`
  flex-shrink: 0;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(14px, 4.07vw, 16px);
  font-weight: 400;
  letter-spacing: -0.03em;
  line-height: 1.4;
  white-space: nowrap;
`;

export function RankingList({ rows }: RankingListProps) {
  return (
    <List aria-label="4위부터 9위까지">
      {rows.map((row) => (
        <Row key={row.rank}>
          <RankLabel>TOP{row.rank}</RankLabel>
          <RowCard>
            <RowName>{row.name}</RowName>
            <RowMemories>{row.memories}명분의 추억</RowMemories>
          </RowCard>
        </Row>
      ))}
    </List>
  );
}
