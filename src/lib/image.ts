/**
 * 업로드 전 클라이언트 1차 최적화:
 * 모바일 데이터 절약을 위해 원본을 JPEG Blob으로 축소한다.
 * (서버의 Cloudinary eager 변환은 이 결과를 소스로 사용한다)
 */
const MAX_EDGE = 1080;
const QUALITY = 0.82;

export async function fileToUploadBlob(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas 2d context unavailable");
    ctx.drawImage(bitmap, 0, 0, width, height);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("이미지 변환에 실패했어요"));
        },
        "image/jpeg",
        QUALITY,
      );
    });
  } finally {
    bitmap.close();
  }
}
