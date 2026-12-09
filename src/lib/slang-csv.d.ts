/** next.config.ts의 turbopack 규칙(type: "raw")으로 문자열로 임포트되는 CSV 모듈 */
declare module "*.csv" {
  const content: string;
  export default content;
}
