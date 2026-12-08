"use client";

import { useMemo } from "react";
import Link from "next/link";
import styled from "styled-components";
import { BottomNav } from "@/components/BottomNav";
import { useData } from "@/lib/data";
import { useSession } from "@/lib/session";
import { PhotoGrid } from "./PhotoGrid";
import { SchoolStatsCard } from "./SchoolStatsCard";

const Screen = styled.main`
  position: absolute;
  inset: 0;
  overflow: clip;
  background: ${({ theme }) => theme.colors.bg};
`;

const ScrollArea = styled.div`
  position: absolute;
  inset: 0;
  overflow-x: hidden;
  overflow-y: auto;
  padding-bottom: 120px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const Header = styled.header`
  padding: 43px 8.7% 0 16px;
  text-align: right;
`;

const Nickname = styled.h1`
  overflow: hidden;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(40px, 12.2vw, 48px);
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const NicknameAccent = styled.span`
  color: ${({ theme }) => theme.colors.accent};
`;

const SchoolLine = styled.p`
  margin-top: 13px;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.muted};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(17px, 5.09vw, 20px);
  font-weight: 400;
  letter-spacing: -0.01em;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const SchoolLineValue = styled.span<{ $hasSchool: boolean }>`
  color: ${({ theme, $hasSchool }) =>
    $hasSchool ? theme.colors.accent : theme.colors.muted};
`;

const SchoolArea = styled.div`
  height: 72px;
  margin-top: 52px;
  padding: 0 8.7% 0 16px;
`;

const Divider = styled.hr`
  height: 1px;
  margin: 0 16px;
  border: 0;
  background: ${({ theme }) => theme.colors.line};
`;

const SettingsSection = styled.nav`
  margin: 26px 16px 0;
  display: flex;
  flex-direction: column;
`;

const SettingsRow = styled(Link)<{ $accent?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 52px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.line};
  color: ${({ theme, $accent }) =>
    $accent ? theme.colors.accent : theme.colors.text70};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 14px;
  font-weight: 500;
  letter-spacing: -0.01em;

  img {
    width: 14px;
    height: 14px;
    transform: rotate(-90deg);
    opacity: 0.55;
  }
`;

export function ProfileScreen() {
  const { user } = useSession();
  const { schools, likedMemories, postedMemories, contribution } = useData();

  const mySchool = useMemo(
    () => schools.find((school) => school.id === user?.schoolId) ?? null,
    [schools, user?.schoolId],
  );

  if (!user) return null;

  const settingsSection = (
    <SettingsSection aria-label="설정">
      {user.isAdmin ? (
        <SettingsRow href="/admin" $accent>
          관리자 페이지
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/icon-chevron.svg" alt="" />
        </SettingsRow>
      ) : null}
      <SettingsRow href="/terms">
        이용약관
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/icon-chevron.svg" alt="" />
      </SettingsRow>
      <SettingsRow href="/privacy">
        개인정보처리방침
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/icon-chevron.svg" alt="" />
      </SettingsRow>
    </SettingsSection>
  );

  // 관리자 계정은 좋아요/게시한 사진 대신 관리자 바로가기만 노출
  if (user.isAdmin) {
    return (
      <Screen>
        <ScrollArea>
          <Header>
            <Nickname>
              <NicknameAccent>{user.nickname}</NicknameAccent>
              <span> 님</span>
            </Nickname>
          </Header>
          {settingsSection}
        </ScrollArea>
        <BottomNav />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollArea>
        <Header>
          <Nickname>
            <NicknameAccent>{user.nickname}</NicknameAccent>
            <span> 님</span>
          </Nickname>
          <SchoolLine>
            소속 학교 :{" "}
            <SchoolLineValue $hasSchool={Boolean(mySchool)}>
              {mySchool ? mySchool.name : "없음"}
            </SchoolLineValue>
          </SchoolLine>
        </Header>

        <SchoolArea>
          {mySchool ? (
            <SchoolStatsCard school={mySchool} contribution={contribution} />
          ) : null}
        </SchoolArea>

        <Divider />

        <PhotoGrid
          title="좋아요를 누른 사진"
          memories={likedMemories}
          emptyText="아직 좋아요를 누른 사진이 없어요"
        />
        <PhotoGrid
          title="게시한 사진"
          memories={postedMemories}
          emptyText="아직 게시한 사진이 없어요"
        />

        {settingsSection}
      </ScrollArea>
      <BottomNav />
    </Screen>
  );
}
