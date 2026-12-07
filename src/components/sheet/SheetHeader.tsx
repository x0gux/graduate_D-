"use client";

import styled from "styled-components";
import type { School } from "@/lib/types";

type SheetHeaderProps = {
  school: School;
  showAddButton: boolean;
  onAdd: () => void;
};

const Header = styled.header`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  margin-top: 18px;
  padding: 0 54px;
`;

const Title = styled.h2`
  max-width: 100%;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(15px, 4.58vw, 18px);
  font-weight: 400;
  line-height: 1.25;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const SchoolName = styled.span`
  color: ${({ theme }) => theme.colors.accent};
`;

const TitleTail = styled.span`
  color: ${({ theme }) => theme.colors.text};
  font-size: 13px;
`;

const AddButton = styled.button`
  position: absolute;
  top: 50%;
  right: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.accent};
  box-shadow: 0 4px 14px rgba(250, 142, 59, 0.32);
  transform: translateY(-50%);
`;

export function SheetHeader({ school, showAddButton, onAdd }: SheetHeaderProps) {
  return (
    <Header>
      <Title>
        <SchoolName>{school.name}</SchoolName>
        <TitleTail> 의 사진첩</TitleTail>
      </Title>
      {showAddButton ? (
        <AddButton type="button" onClick={onAdd} aria-label="사진 추가하기">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
            <path
              d="M7.5 2.5V12.5M2.5 7.5H12.5"
              stroke="white"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </AddButton>
      ) : null}
    </Header>
  );
}
