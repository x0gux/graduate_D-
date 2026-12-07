"use client";

import styled from "styled-components";

const FILTERS = ["전체", "고등학교", "중학교", "초등학교"] as const;

export type SchoolFilter = (typeof FILTERS)[number];

type HomeTopBarProps = {
  query: string;
  filter: SchoolFilter;
  onQueryChange: (query: string) => void;
  onFilterChange: (filter: SchoolFilter) => void;
};

const TopBar = styled.div`
  position: absolute;
  top: clamp(40px, 7dvh, 58px);
  right: 5.1%;
  left: 5.1%;
  z-index: 20;
`;

const SearchBox = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  height: 48px;
  padding: 0 18px 0 56px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 24px;
  background: rgba(22, 23, 28, 0.82);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
`;

const SearchIcon = styled.img`
  position: absolute;
  top: 50%;
  left: 16px;
  width: 24px;
  height: 24px;
  max-width: none;
  transform: translateY(-50%);
  opacity: 0.72;
`;

const SearchInput = styled.input`
  width: 100%;
  height: 100%;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 16px;
  font-weight: 400;
  letter-spacing: -0.01em;

  &::placeholder {
    color: ${({ theme }) => theme.colors.text55};
  }
`;

const ChipRow = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const ChipButton = styled.button<{ $active: boolean }>`
  padding: 7px 11px;
  border: 1px solid
    ${({ $active }) => ($active ? "#fff" : "rgba(255, 255, 255, 0.14)")};
  border-radius: 15px;
  background: ${({ $active }) =>
    $active ? "#fff" : "rgba(22, 23, 28, 0.72)"};
  box-shadow: ${({ $active }) =>
    $active ? "0 4px 12px rgba(0, 0, 0, 0.24)" : "none"};
  color: ${({ $active }) =>
    $active ? "#17181c" : "rgba(255, 255, 255, 0.85)"};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 12px;
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 15px;
  white-space: nowrap;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition:
    background 140ms ease,
    color 140ms ease;
`;

export function HomeTopBar({
  query,
  filter,
  onQueryChange,
  onFilterChange,
}: HomeTopBarProps) {
  return (
    <TopBar>
      <SearchBox>
        <SearchIcon src="/assets/icon-search.svg" alt="" />
        <SearchInput
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="학교 검색"
          aria-label="학교 검색"
          autoComplete="off"
          spellCheck={false}
        />
      </SearchBox>

      <ChipRow role="group" aria-label="학교 종류 필터">
        {FILTERS.map((item) => (
          <ChipButton
            key={item}
            type="button"
            $active={filter === item}
            onClick={() => onFilterChange(item)}
            aria-pressed={filter === item}
          >
            {item}
          </ChipButton>
        ))}
      </ChipRow>
    </TopBar>
  );
}
