"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import styled from "styled-components";
import type { School } from "@/lib/types";

export type MapAnchor = {
  x: number;
  y: number;
};

type LeafletMapProps = {
  schools: School[];
  selectedSchoolId: string | null;
  onSelectSchool: (school: School) => void;
  onMapClick: () => void;
  onAnchorChange: (anchor: MapAnchor | null) => void;
};

const INITIAL_CENTER: [number, number] = [36.35, 127.95];
const INITIAL_ZOOM = 7;

const MapRoot = styled.div`
  position: absolute;
  inset: 0;
  z-index: 0;
  background: ${({ theme }) => theme.colors.bg};

  .leaflet-container {
    width: 100%;
    height: 100%;
    background: ${({ theme }) => theme.colors.bg};
    font-family: ${({ theme }) => theme.fonts.body};
  }

  .leaflet-tile-pane {
    filter: invert(100%) hue-rotate(180deg) brightness(90%) contrast(92%) saturate(80%);
  }

  .leaflet-div-icon {
    background: transparent;
    border: 0;
  }

  .gradmap-pin {
    position: relative;
    display: block;
    width: 100%;
    height: 100%;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }

  .gradmap-pin:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.accent};
    outline-offset: 6px;
    border-radius: 50%;
  }

  .gradmap-pin--open img {
    position: absolute;
    top: -10px;
    left: -16px;
    width: 58px;
    height: 64px;
    max-width: none;
    pointer-events: none;
  }

  .gradmap-pin--locked img {
    position: absolute;
    top: -8px;
    left: -14px;
    width: 58px;
    height: 66px;
    max-width: none;
    pointer-events: none;
  }

  .leaflet-control-attribution {
    margin: 0 12px 98px 0 !important;
    padding: 2px 7px !important;
    border-radius: 6px;
    background: rgba(14, 15, 19, 0.65) !important;
    color: rgba(255, 255, 255, 0.45) !important;
    font-size: 9px !important;
    line-height: 1.3 !important;
    backdrop-filter: blur(4px);
  }

  .leaflet-control-attribution a {
    color: rgba(255, 255, 255, 0.6) !important;
  }
`;

const Canvas = styled.div`
  width: 100%;
  height: 100%;
`;

function createSchoolIcon(school: School) {
  const isOpen = school.isOpen;
  const width = isOpen ? 26 : 30;
  const height = isOpen ? 32 : 38;
  const imgSrc = isOpen ? "/assets/pin-school.svg" : "/assets/pin-locked.svg";
  const kindClass = isOpen ? "gradmap-pin--open" : "gradmap-pin--locked";

  return L.divIcon({
    className: "",
    iconSize: [width, height],
    iconAnchor: [width / 2, height],
    html: `<button type="button" class="gradmap-pin ${kindClass}" aria-label="${school.name} 선택"><img src="${imgSrc}" alt="" /></button>`,
  });
}

export function LeafletMap({
  schools,
  selectedSchoolId,
  onSelectSchool,
  onMapClick,
  onAnchorChange,
}: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);

  const schoolsRef = useRef(schools);
  const selectedIdRef = useRef(selectedSchoolId);
  const onSelectRef = useRef(onSelectSchool);
  const onMapClickRef = useRef(onMapClick);
  const onAnchorChangeRef = useRef(onAnchorChange);

  useEffect(() => {
    schoolsRef.current = schools;
    selectedIdRef.current = selectedSchoolId;
    onSelectRef.current = onSelectSchool;
    onMapClickRef.current = onMapClick;
    onAnchorChangeRef.current = onAnchorChange;
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: INITIAL_CENTER,
      zoom: INITIAL_ZOOM,
      minZoom: 6,
      maxZoom: 18,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    const markerLayer = L.layerGroup().addTo(map);
    mapRef.current = map;
    markerLayerRef.current = markerLayer;

    const emitAnchor = () => {
      const currentId = selectedIdRef.current;
      if (!currentId) {
        onAnchorChangeRef.current(null);
        return;
      }
      const target = schoolsRef.current.find((s) => s.id === currentId);
      if (!target) {
        onAnchorChangeRef.current(null);
        return;
      }
      const pt = map.latLngToContainerPoint([target.lat, target.lng]);
      onAnchorChangeRef.current({ x: pt.x, y: pt.y });
    };

    map.on("click", () => onMapClickRef.current());
    map.on("move zoom resize", emitAnchor);

    const ro = new ResizeObserver(() => {
      map.invalidateSize();
      emitAnchor();
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      markerLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const layer = markerLayerRef.current;
    if (!layer) return;

    layer.clearLayers();
    for (const school of schools) {
      const marker = L.marker([school.lat, school.lng], {
        icon: createSchoolIcon(school),
        keyboard: false,
      });
      marker.on("click", () => {
        onSelectRef.current(school);
      });
      marker.addTo(layer);
    }
  }, [schools]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!selectedSchoolId) {
      onAnchorChangeRef.current(null);
      return;
    }

    const school = schools.find((s) => s.id === selectedSchoolId);
    if (!school) {
      onAnchorChangeRef.current(null);
      return;
    }

    const pt = map.latLngToContainerPoint([school.lat, school.lng]);
    const size = map.getSize();
    const minY = 170;
    const maxY = Math.max(minY + 40, size.y - 250);
    const minX = 115;
    const maxX = Math.max(minX + 20, size.x - 115);

    let dx = 0;
    let dy = 0;
    if (pt.x < minX) dx = pt.x - minX;
    else if (pt.x > maxX) dx = pt.x - maxX;

    if (pt.y < minY) dy = pt.y - minY;
    else if (pt.y > maxY) dy = pt.y - maxY;

    onAnchorChangeRef.current({ x: pt.x, y: pt.y });

    if (dx !== 0 || dy !== 0) {
      map.panBy([dx, dy], { animate: true, duration: 0.25 });
    }
  }, [selectedSchoolId, schools]);

  return (
    <MapRoot>
      <Canvas ref={containerRef} aria-label="전국 학교 지도" />
    </MapRoot>
  );
}
