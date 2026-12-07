"use client";

import styled from "styled-components";
import type { School } from "@/lib/types";

type SearchResultsProps = {
  query: string;
  results: School[];
  onSelect: (school: School) => void;
  /** 매칭 결과가 없을 때 — '{입력값}' 으로 학교 추가 */
  onAdd: (name: string) => void;
};

const Panel = styled.div`
  position: absolute;
  top: 154px;
  right: 5.1%;
  left: 5.1%;
  z-index: 15;
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 16px;
  background: rgba(22, 23, 28, 0.96);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const ResultItem = styled.button`
  display: flex;
  align-items: center;
  width: 100%;
  padding: 13px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 14px;
  font-weight: 400;
  letter-spacing: -0.02em;
  text-align: left;

  &:hover {
    background: rgba(255, 255, 255, 0.06);
  }
`;

const AddItem = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 14px 16px;
  color: ${({ theme }) => theme.colors.accent};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 14px;
  font-weight: 400;
  letter-spacing: -0.02em;
  text-align: left;

  &:hover {
    background: rgba(250, 142, 59, 0.08);
  }
`;

const AddItemName = styled.span`
  color: ${({ theme }) => theme.colors.text};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export function SearchResults({ query, results, onSelect, onAdd }: SearchResultsProps) {
  const trimmed = query.trim();

  return (
    <Panel role="listbox" aria-label="학교 검색 결과">
      {results.map((school) => (
        <ResultItem
          key={school.id}
          type="button"
          role="option"
          aria-selected="false"
          onClick={() => onSelect(school)}
        >
          {school.name}
        </ResultItem>
      ))}

      {results.length === 0 ? (
        <AddItem type="button" onClick={() => onAdd(trimmed)}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M7 2.2V11.8M2.2 7H11.8"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <AddItemName>&apos;{trimmed}&apos;</AddItemName>
          <span>학교 추가</span>
        </AddItem>
      ) : null}
    </Panel>
  );
}
