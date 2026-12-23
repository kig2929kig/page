# 영혼이 반쯤 빠진 김부장

일상, IT, 그리고 가끔 드는 생각들을 편하게 적어 두는 개인 블로그입니다.
[Frosti](https://github.com/EveSunMaple/Frosti) 테마(Astro)를 바탕으로 만들었습니다.

- 사이트 주소: https://kig2929kig.pages.dev/
- 글쓴이: 잉구탱구
- 문의: kig2929kig@gmail.com

## 개발

Node.js 22.12 이상이 필요합니다.

```sh
npm install
npm run build   # astro check && astro build && pagefind --site dist
npm run preview
```

- 설정: `frosti.config.yaml`
- 글: `src/content/blog/*.md`
- 한국어 문구: `src/i18n/translations.yaml`
- 검색 색인은 `npm run build` 안에서 Pagefind가 `dist/pagefind`에 생성합니다.
- 개발 서버에서 검색을 쓰려면 `npm run search:index`로 색인을 만든 뒤 `npm run dev`를 실행하세요.

## 배포

`dist/`를 Cloudflare Pages 프로젝트(`kig2929kig`)에 직접 업로드(Direct Upload)합니다.
