"use client";

import styled from "styled-components";
import type { Memory } from "@/lib/types";

type PhotoGridProps = {
  title: string;
  memories: Memory[];
  emptyText: string;
};

const Section = styled.section`
  margin-top: 24px;

  & + & {
    margin-top: 19px;
  }
`;

const SectionTitle = styled.h2`
  padding: 0 16px;
  color: ${({ theme }) => theme.colors.muted};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 20px;
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.25;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1px;
  margin-top: 19px;
  background: ${({ theme }) => theme.colors.bg};
`;

const Tile = styled.div`
  position: relative;
  overflow: hidden;
  aspect-ratio: 1 / 1;
  border: 1px solid #000;
  background: rgba(32, 32, 32, 0.5);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const EmptyBox = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 132px;
  margin-top: 19px;
  padding: 0 24px;

  p {
    color: ${({ theme }) => theme.colors.empty};
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: 16px;
    font-weight: 400;
    letter-spacing: -0.01em;
    line-height: 1.4;
    text-align: center;
    word-break: keep-all;
  }
`;

export function PhotoGrid({ title, memories, emptyText }: PhotoGridProps) {
  return (
    <Section aria-label={title}>
      <SectionTitle>{title}</SectionTitle>
      {memories.length > 0 ? (
        <Grid>
          {memories.map((memory) => (
            <Tile key={memory.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={memory.thumb || memory.src}
                alt={memory.caption || "졸업 추억 사진"}
              />
            </Tile>
          ))}
        </Grid>
      ) : (
        <EmptyBox>
          <p>{emptyText}</p>
        </EmptyBox>
      )}
    </Section>
  );
}
