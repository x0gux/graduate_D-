/**
 * 주소 → 위도/경도 지오코딩 프록시 (OpenStreetMap Nominatim)
 * - API 키가 필요 없는 무료 서비스 (데모 용도)
 * - Nominatim 정책상 User-Agent 헤더 필수, 초당 1회 요청 제한
 * - 한국 도로명+건물번호는 커버리지가 약해 토큰을 줄여가며 재시도한다
 *   (예: "부산광역시 강서구 범방로 42" → "부산광역시 강서구 범방로" → "부산광역시 강서구")
 */
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function addressCandidates(query: string): string[] {
  const tokens = query.split(/\s+/).filter(Boolean);
  const candidates = [query];
  for (let end = tokens.length - 1; end >= 2; end -= 1) {
    candidates.push(tokens.slice(0, end).join(" "));
  }
  return [...new Set(candidates)];
}

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim();
  if (!query) {
    return Response.json({ error: "주소가 없어요" }, { status: 400 });
  }

  try {
    const candidates = addressCandidates(query);

    for (let index = 0; index < candidates.length; index += 1) {
      const url = `${NOMINATIM_URL}?format=json&limit=1&countrycodes=kr&q=${encodeURIComponent(candidates[index])}`;
      const response = await fetch(url, {
        headers: {
          "User-Agent": "gradmap-demo/1.0 (school map locator)",
          "Accept-Language": "ko",
        },
        signal: AbortSignal.timeout(8000),
      });

      if (response.ok) {
        const results = (await response.json()) as Array<{
          lat: string;
          lon: string;
        }>;
        if (results.length > 0) {
          return Response.json({
            lat: Number.parseFloat(results[0].lat),
            lng: Number.parseFloat(results[0].lon),
          });
        }
      }

      // Nominatim 초당 1회 제한 준수
      if (index < candidates.length - 1) await sleep(1100);
    }

    return Response.json(
      { error: "주소를 찾을 수 없어요 — 시/구까지만 입력해보세요" },
      { status: 404 },
    );
  } catch (error) {
    console.error("[gradmap/geocode]", error);
    return Response.json(
      { error: "주소 검색에 실패했어요 — 잠시 후 다시 시도해주세요" },
      { status: 502 },
    );
  }
}
