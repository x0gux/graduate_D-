"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import styled from "styled-components";
import { BottomNav } from "@/components/BottomNav";
import type { LegalDocument } from "./content";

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
  padding-bottom: 118px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const Header = styled.header`
  display: flex;
  align-items: center;
  gap: 8px;
  height: 56px;
  padding: 0 16px;
`;

const BackButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;

  img {
    width: 20px;
    height: 20px;
    transform: rotate(90deg);
  }
`;

const HeaderTitle = styled.h1`
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 20px;
  font-weight: 400;
  letter-spacing: -0.02em;
`;

const Body = styled.article`
  padding: 10px 5.6% 0;
`;

const EffectiveDate = styled.p`
  color: ${({ theme }) => theme.colors.muted3};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 12px;
  font-weight: 500;
  letter-spacing: -0.01em;
`;

const Intro = styled.p`
  margin-top: 10px;
  color: ${({ theme }) => theme.colors.text70};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 13px;
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1.65;
  word-break: keep-all;
`;

const Section = styled.section`
  margin-top: 30px;
`;

const SectionHeading = styled.h2`
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 17px;
  font-weight: 400;
  letter-spacing: -0.01em;
`;

const Paragraph = styled.p`
  margin-top: 10px;
  color: ${({ theme }) => theme.colors.text70};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 13px;
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1.65;
  word-break: keep-all;
`;

const BulletList = styled.ul`
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 7px;
`;

const Bullet = styled.li`
  position: relative;
  padding-left: 13px;
  color: ${({ theme }) => theme.colors.text70};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 13px;
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1.6;
  word-break: keep-all;

  &::before {
    content: "";
    position: absolute;
    top: 9px;
    left: 2px;
    width: 4px;
    height: 4px;
    border-radius: 99px;
    background: ${({ theme }) => theme.colors.accent};
  }
`;

const InlineLink = styled(Link)`
  color: ${({ theme }) => theme.colors.accent};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 13px;
  font-weight: 500;
  letter-spacing: -0.01em;
  text-decoration: underline;
  text-underline-offset: 2px;
`;

/** 이용약관·개인정보처리방침 공용 문서 화면 */
export function LegalScreen({ document }: { document: LegalDocument }) {
  const router = useRouter();

  return (
    <Screen>
      <ScrollArea>
        <Header>
          <BackButton type="button" onClick={() => router.back()} aria-label="뒤로가기">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/icon-chevron.svg" alt="" />
          </BackButton>
          <HeaderTitle>{document.title}</HeaderTitle>
        </Header>

        <Body>
          <EffectiveDate>시행일 : {document.effectiveDate}</EffectiveDate>
          <Intro>{document.intro}</Intro>

          {document.sections.map((section) => (
            <Section key={section.heading}>
              <SectionHeading>{section.heading}</SectionHeading>
              {section.paragraphs.map((paragraph) => (
                <Paragraph key={paragraph}>{paragraph}</Paragraph>
              ))}
              {section.bullets ? (
                <BulletList>
                  {section.bullets.map((bullet) => (
                    <Bullet key={bullet}>{bullet}</Bullet>
                  ))}
                </BulletList>
              ) : null}
            </Section>
          ))}

          <Section>
            <SectionHeading>문의 및 신고</SectionHeading>
            <Paragraph>
              부적절한 게시물은 사진 상세 화면의 신고 버튼으로 접수해주세요.
              접수된 신고는 관리자가 확인하여 처리합니다.
            </Paragraph>
            <Paragraph>
              <InlineLink href="/terms">이용약관</InlineLink>
              {" · "}
              <InlineLink href="/privacy">개인정보처리방침</InlineLink>
            </Paragraph>
          </Section>
        </Body>
      </ScrollArea>
      <BottomNav />
    </Screen>
  );
}
