# 영혼이 반쯤 빠진 김부장

일상, IT, 그리고 가끔 드는 생각들을 편하게 적어 두는 개인 블로그입니다.

- 사이트: <https://kig2929kig.pages.dev/>
- 운영: [잉구탱구 (@kig2929kig)](https://github.com/kig2929kig)
- 문의: <kig2929kig@gmail.com>

## 기술 스택

- [Astro](https://astro.build/) + [AstroPaper](https://github.com/satnaing/astro-paper) (MIT)
- Tailwind CSS
- Pagefind 정적 검색
- sitemap / RSS
- 배포: Cloudflare Pages

## 글 쓰기

`src/content/posts/` 아래에 `.md` 파일을 추가합니다.

```yaml
---
title: "글 제목"
pubDatetime: 2026-12-23T10:30:00+09:00
description: "글 요약"
tags:
  - 일상
  - 기록
draft: false
---

본문...
```

## 개발

```bash
npm install
npm run dev     # 로컬 미리보기
npm run build   # dist/ 빌드 (검색 색인 포함)
npm run preview # 빌드 결과 미리보기
```

## 설정

사이트 이름, 설명, 언어(`ko`), 시간대(`Asia/Seoul`), 소셜 링크 등은
`astro-paper.config.ts`에서 바꿀 수 있습니다.

## 라이선스

이 블로그는 [AstroPaper](https://github.com/satnaing/astro-paper) 템플릿(MIT License)을
바탕으로 꾸몄습니다. 템플릿의 라이선스 전문은 `LICENSE` 파일에 있습니다.
