# 영혼이 반쯤 빠진 김부장

일상, IT, 그리고 가끔 드는 생각들을 편하게 적어 두는 개인 블로그입니다.
[Bookworm Light Astro](https://github.com/themefisher/bookworm-light-astro) 테마(Astro)를 바탕으로 만들었습니다.

- 사이트 주소: https://kig2929kig.pages.dev/
- 글쓴이: 잉구탱구
- 문의: kig2929kig@gmail.com

## 개발

Node.js 22.12 이상이 필요합니다.

```sh
npm install
npm run build
npm run preview
```

- 설정: `src/config/config.json`, `src/config/menu.json`, `src/config/social.json`, `src/config/theme.json`
- 글: `src/content/posts/*.md`
- 소개: `src/content/about/-index.md`
- 이미지: `public/images/`
- Pretendard Variable 폰트: `public/fonts/pretendard/`

## 배포

`dist/`를 Cloudflare Pages 프로젝트(`kig2929kig`)에 직접 업로드(Direct Upload)합니다.
