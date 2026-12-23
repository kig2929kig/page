import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: "https://ingutangu-log.pages.dev/",
    title: "잉구탱구의 기록장",
    description:
      "일상, IT, 그리고 가끔 드는 생각들을 편하게 적어 두는 공간입니다.",
    author: "잉구탱구",
    profile: "https://github.com/kig2929kig",
    ogImage: "og.jpg",
    lang: "ko",
    timezone: "Asia/Seoul",
    dir: "ltr",
  },
  posts: {
    perPage: 6,
    perIndex: 6,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: false,
    showArchives: true,
    showBackButton: true,
    editPost: {
      enabled: false,
    },
    search: "pagefind",
    toc: true,
  },
  socials: [
    {
      name: "github",
      url: "https://github.com/kig2929kig",
      linkTitle: "잉구탱구의 GitHub",
    },
    {
      name: "mail",
      url: "mailto:kig2929kig@gmail.com",
      linkTitle: "잉구탱구에게 메일 보내기",
    },
  ],
  shareLinks: [
    { name: "whatsapp", url: "https://wa.me/?text=" },
    { name: "facebook", url: "https://www.facebook.com/sharer.php?u=" },
    { name: "x", url: "https://x.com/intent/post?url=" },
    { name: "telegram", url: "https://t.me/share/url?url=" },
    { name: "pinterest", url: "https://pinterest.com/pin/create/button/?url=" },
    { name: "mail", url: "mailto:?subject=%EC%9E%89%EA%B5%AC%ED%83%B1%EA%B5%AC%EC%9D%98%20%EA%B8%B0%EB%A1%9D%EC%9E%A5&body=" },
  ],
});
