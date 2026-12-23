import { readFileSync, writeFileSync } from "node:fs";
// 대표이미지(글자 없는 버전)는 GitHub 커넥터가 바이너리를 못 올려 base64 텍스트로 보관하고 빌드 때 복원한다.
const b64 = readFileSync("assets/kimboojang-hero.b64.txt", "utf8").replace(/\s/g, "");
writeFileSync("public/images/kimboojang-hero.jpg", Buffer.from(b64, "base64"));
