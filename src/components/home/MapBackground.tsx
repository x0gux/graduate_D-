"use client";

import dynamic from "next/dynamic";
import styled from "styled-components";
import type { School } from "@/lib/types";
import type { MapAnchor } from "./LeafletMap";

const MapPlaceholder = styled.div`
  position: absolute;
  inset: 0;
  z-index: 0;
  background: ${({ theme }) => theme.colors.bg};
`;

const TopScrim = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  z-index: 2;
  height: 22.8%;
  background: linear-gradient(
    to bottom,
    rgba(8, 9, 13, 0.45) 0%,
    rgba(8, 9, 13, 0) 100%
  );
  pointer-events: none;
`;

const DynamicLeafletMap = dynamic(
  () => import("./LeafletMap").then((mod) => mod.LeafletMap),
  {
    ssr: false,
    loading: () => <MapPlaceholder aria-hidden="true" />,
  },
);

type MapBackgroundProps = {
  schools: School[];
  selectedSchoolId: string | null;
  onSelectSchool: (school: School) => void;
  onMapClick: () => void;
  onAnchorChange: (anchor: MapAnchor | null) => void;
};

export function MapBackground({
  schools,
  selectedSchoolId,
  onSelectSchool,
  onMapClick,
  onAnchorChange,
}: MapBackgroundProps) {
  return (
    <>
      <DynamicLeafletMap
        schools={schools}
        selectedSchoolId={selectedSchoolId}
        onSelectSchool={onSelectSchool}
        onMapClick={onMapClick}
        onAnchorChange={onAnchorChange}
      />
      <TopScrim aria-hidden="true" />
    </>
  );
}
