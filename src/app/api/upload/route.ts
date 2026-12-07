import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

/**
 * 사진 업로드 라우트 (Cloudinary)
 *
 * - api_secret 이 서버에만 존재하므로 클라이언트는 이 라우트로 프록시 업로드한다.
 * - eager 변환으로 그리드/상세용 최적화 이미지를 업로드 즉시 생성한다.
 * - 반환되는 URL은 (public_id, 변환, 버전) 단위로 불변 → Cloudinary CDN이
 *   장기 캐싱하며, 동일 URL 재요청은 브라우저 디스크 캐시로 해소된다.
 */

/** 상세 보기용: 393px @2x ≈ 786px 까지, 원본 비율 유지 */
export const DETAIL_TRANSFORMATION = {
  width: 800,
  crop: "limit" as const,
  quality: "auto:good" as const,
  fetch_format: "auto" as const,
};

/** 그리드 썸네일용: 3열 타일(131px @2x ≈ 262px) 커버 + 여유 */
export const THUMB_TRANSFORMATION = {
  width: 400,
  height: 400,
  crop: "fill" as const,
  quality: "auto:eco" as const,
  fetch_format: "auto" as const,
};

const MAX_FILE_SIZE = 8 * 1024 * 1024;

export async function POST(request: Request) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret || apiSecret.startsWith("<")) {
    return Response.json(
      {
        error:
          "Cloudinary 설정이 없어요 — .env.local 의 CLOUDINARY_API_SECRET 를 채워주세요",
      },
      { status: 500 },
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return Response.json({ error: "파일이 없어요" }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return Response.json(
      { error: "이미지 파일만 업로드할 수 있어요" },
      { status: 415 },
    );
  }
  if (file.size > MAX_FILE_SIZE) {
    return Response.json({ error: "파일이 너무 커요" }, { status: 413 });
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "gradmap/memories",
          // 업로드 즉시 파생 이미지 생성 (URL이 바로 유효함)
          eager: [DETAIL_TRANSFORMATION, THUMB_TRANSFORMATION],
          eager_async: false,
        },
        (error, uploadResult) => {
          if (error || !uploadResult) {
            reject(error ?? new Error("Cloudinary upload failed"));
            return;
          }
          resolve(uploadResult);
        },
      );
      stream.end(buffer);
    });

    const eager = result.eager ?? [];
    return Response.json({
      // 버전 포함 불변 URL — CDN 캐시 키로 안정적
      src: eager[0]?.secure_url ?? result.secure_url,
      thumb: eager[1]?.secure_url ?? eager[0]?.secure_url ?? result.secure_url,
    });
  } catch (error) {
    console.error("[gradmap/upload]", error);
    return Response.json(
      { error: "업로드에 실패했어요 — 잠시 후 다시 시도해주세요" },
      { status: 502 },
    );
  }
}
