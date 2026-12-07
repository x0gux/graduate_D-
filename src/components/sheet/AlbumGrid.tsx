"use client";

import styled from "styled-components";
import type { Memory } from "@/lib/types";

type AlbumGridProps = {
  memories: Memory[];
  /** Firestore 최초 로딩 중 — 빈 상태 문구 대신 아무것도 보여주지 않는다 */
  loading: boolean;
  onSelect: (index: number) => void;
};

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1px;
  background: #000;
`;

const Cell = styled.button`
  position: relative;
  overflow: hidden;
  aspect-ratio: 1 / 1;
  border: 0;
  background: rgba(32, 32, 32, 0.5);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: opacity 140ms ease;
  }

  &:hover img {
    opacity: 0.86;
  }
`;

const EmptyMessage = styled.p`
  padding: 96px 20px;
  color: ${({ theme }) => theme.colors.empty};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 16px;
  text-align: center;
`;

export function AlbumGrid({ memories, loading, onSelect }: AlbumGridProps) {
  if (!loading && memories.length === 0) {
    return <EmptyMessage>아직 사진첩에 사진이 없어요</EmptyMessage>;
  }

  if (loading) {
    return null;
  }

  return (
    <Grid>
      {memories.map((memory, index) => (
        <Cell
          key={memory.id}
          type="button"
          onClick={() => onSelect(index)}
          aria-label={`${memory.caption || "추억 사진"} 자세히 보기`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={memory.thumb || memory.src} alt={memory.caption || "졸업 추억 사진"} />
        </Cell>
      ))}
    </Grid>
  );
}
