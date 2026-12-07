"use client";

import { useMemo } from "react";
import styled from "styled-components";
import { BottomNav } from "@/components/BottomNav";
import { useData } from "@/lib/data";
import { buildRanking } from "@/lib/ranking";
import { RankingList } from "./RankingList";
import { RankingPodium } from "./RankingPodium";

const Screen = styled.main`
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.bg};
`;

const FixedTop = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 5;
`;

const ScrollList = styled.div`
  position: absolute;
  top: 360px;
  right: 0;
  bottom: 118px;
  left: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const Title = styled.h1`
  margin: 0 16px;
  padding-top: 33px;
  color: ${({ theme }) => theme.colors.accent};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(27px, 8.14vw, 32px);
  font-weight: 400;
  letter-spacing: -0.07em;
  line-height: 1.2;
  text-align: center;
  white-space: nowrap;
`;

const Subtitle = styled.p`
  margin-top: 2px;
  padding: 0 24px;
  color: ${({ theme }) => theme.colors.subtitle};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: clamp(10px, 2.8vw, 11px);
  font-weight: 500;
  letter-spacing: -0.07em;
  line-height: 1.5;
  text-align: center;
  white-space: nowrap;
`;

export function RankingScreen() {
  const { schools, loading } = useData();
  const { podium, rows } = useMemo(() => buildRanking(schools), [schools]);

  return (
    <Screen>
      <FixedTop>
        <Title>추억이 가장 잘 쌓인 학교는..</Title>
        <Subtitle>
          추억은 참여명분 + 하트 수 + 수집률을 계산하여 종합합니다.
        </Subtitle>

        {loading ? null : <RankingPodium schools={podium} />}
      </FixedTop>

      <ScrollList>
        {loading ? null : <RankingList rows={rows} />}
      </ScrollList>

      <BottomNav />
    </Screen>
  );
}
