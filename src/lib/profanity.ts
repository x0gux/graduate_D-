/**
 * 욕설 검사 유틸
 *
 * 금칙어 목록은 src/lib/slang.csv 에서 관리한다 ("단어", 형식의 CSV).
 * next.config.ts 의 turbopack 규칙(type: "raw")으로 CSV를 문자열로 임포트한다.
 *
 * - 공백·특수문자·숫자 변형("시 발", "씨..발", "시1발", "FUCK")를 정규화해 검사한다.
 * - "시이이발", "존아나"처럼 글자 사이에 모음을 끼워 넣어 우회하는 시도는
 *   금칙어 글자 사이에 모음(받침 없는 글자·자모 모음)이 끼어드는 것을 허용해 검출한다.
 */

import slangCsv from "./slang.csv";

/** CSV에 없는 자음 축약 우회 형태 보강 */
const EXTRA_BANNED_WORDS = [
  "ㅅㅂ",
  "ㅆㅂ",
  "ㅆ발",
  "ㅂㅅ",
  "ㅅㄲ",
  "ㅈㄴ",
  "ㅈㄹ",
  "ㄱㅅㄲ",
  "ㅄ",
];

/** 한글(음절+자모), 영문 소문자만 남긴다 (공백·특수문자·숫자 제거로 우회 차단) */
const STRIP_PATTERN = /[^가-힣ㄱ-ㅎㅏ-ㅣa-z]/gu;

function normalize(text: string): string {
  return text.toLowerCase().replace(STRIP_PATTERN, "");
}

/** 자모 모음(ㅏ~ㅣ)인지 */
function isJamoVowel(char: string): boolean {
  const code = char.codePointAt(0) ?? 0;
  return code >= 0x314f && code <= 0x3163;
}

/** 받침 없는 글자(시, 이, 고 등)인지 — 한글 음절은 초성×중성×종성 합성 코드로 구성된다 */
function isVowelOnlySyllable(char: string): boolean {
  const code = char.codePointAt(0) ?? 0;
  return code >= 0xac00 && code <= 0xd7a3 && (code - 0xac00) % 28 === 0;
}

/** 금칙어 글자 사이에 끼어들 수 있는 모음인지 */
function isVowelFiller(char: string): boolean {
  return isJamoVowel(char) || isVowelOnlySyllable(char);
}

/**
 * 금칙어가 텍스트에 포함되어 있는지 검사한다.
 * 금칙어의 글자들은 순서대로 등장하고, 글자 사이에는 모음만 끼어들 수 있다.
 * (모음이 없으면 일반 substring과 동일하게 동작한다)
 */
function containsWithVowelFiller(text: string, word: string): boolean {
  const chars = [...word];
  if (chars.length === 0) return false;

  for (let start = 0; start < text.length; start++) {
    if (text[start] !== chars[0]) continue;

    let index = start + 1;
    let matched = true;
    for (let k = 1; k < chars.length; k++) {
      // 사이의 모음은 건너뛴다
      while (
        index < text.length &&
        text[index] !== chars[k] &&
        isVowelFiller(text[index])
      ) {
        index++;
      }
      if (index >= text.length || text[index] !== chars[k]) {
        matched = false;
        break;
      }
      index++;
    }
    if (matched) return true;
  }
  return false;
}

/**
 * slang.csv 파싱 — 한 줄에 `"단어",` 형식 (BOM·CRLF 포함).
 * 정규화 후 한 글자 영문(숫자 제거로 생긴 잔여물 "f" 등)은 오탐 위험이 있어 제외한다.
 */
export function parseSlangCsv(csv: string): string[] {
  const words = new Set<string>();
  for (const rawLine of csv.split(/\r?\n/)) {
    const word = normalize(rawLine.replace(/["',]/gu, ""));
    // 헤더(slang)와 빈 줄 건너뛰기
    if (!word || word === "slang") continue;
    // 한 글자 영문은 제외, 한글(음절·자모) 한 글자 욕설(씹, 좆 등)은 유지
    if (word.length < 2 && !/[가-힣ㄱ-ㅎㅏ-ㅣ]/u.test(word)) continue;
    words.add(word);
  }
  return [...words];
}

const BANNED_WORDS: readonly string[] = [
  ...parseSlangCsv(slangCsv),
  ...EXTRA_BANNED_WORDS,
];

/** 텍스트에 금칙어가 포함되어 있으면 true */
export function containsProfanity(text: string): boolean {
  const normalized = normalize(text);
  if (!normalized) return false;
  return BANNED_WORDS.some((word) =>
    containsWithVowelFiller(normalized, word),
  );
}
