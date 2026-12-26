---
title: "먹지캠 개인정보처리방침"
meta_title: ""
description: "먹지캠(MEOKJI — Analog Ink Camera)은 개인정보를 수집·전송하지 않습니다. 100% 오프라인 카메라 앱의 공식 개인정보처리방침 (한국어 · English)."
date: 2026-12-26T14:30:00+09:00
image: "/images/meokji-privacy-policy-cover.png"
categories: ["먹지캠"]
authors: ["잉구탱구"]
tags: ["개인정보처리방침", "먹지캠", "MEOKJI"]
draft: false
---

**시행일:** 2026년 12월 26일
**앱:** 먹지캠 (MEOKJI — Analog Ink Camera) · `com.ingutengu.meokjicam`
**개발자:** 잉구탱구 · **문의:** kig2929kig@gmail.com

> **먹지캠은 이용자의 개인정보를 수집하지 않습니다.** 사진을 찍어 판화·인쇄물 느낌으로 바꿔 주는 100% 오프라인 카메라 앱이며, 촬영·편집·저장의 전 과정이 이용자의 기기 안에서만 이루어집니다.
>
> **핵심 요약:** 수집 없음 · 서버 전송 없음 · 광고 없음 · 제3자 SDK 없음 · 계정·로그인 없음 · 인터넷 권한 없음

## 1. 목적과 적용 범위

이 개인정보처리방침은 잉구탱구(이하 "개발자")가 Google Play 스토어를 통해 제공하는 모바일 앱 **먹지캠(MEOKJI — Analog Ink Camera)**(이하 "앱")에 적용됩니다. 개발자는 이용자의 개인정보를 소중하게 생각하며, 앱이 어떤 개인정보도 수집·저장·전송하지 않도록 설계했습니다. 이 방침은 앱이 어떤 권한을 사용하고 사진이 어디에서 처리되는지를 투명하게 안내합니다.

## 2. 수집하는 개인정보 — 없음

- 앱은 이름, 이메일 주소, 전화번호, 연락처, 위치, 기기 식별자, 계정 정보 등 **어떠한 개인정보도 수집하지 않습니다.**
- 회원가입·로그인·계정이 없으며, 이용자를 식별할 수 있는 정보를 요구하지 않습니다.
- 앱 안에서 입력하는 제목·문구·메모·날짜·명함 정보 등은 **기기 안에서만 이미지로 그려지며** 외부로 전송되지 않습니다.
- 앱은 분석(애널리틱스)·광고·크래시 리포팅·소셜 로그인 등 **제3자 SDK를 포함하지 않습니다.**
- Google Play의 "데이터 보안" 섹션에도 앱이 수집하거나 공유하는 데이터가 **없음**으로 신고되어 있습니다.

## 3. 정보의 전송 및 제3자 제공 — 없음

- 앱은 서버와 통신하지 않습니다. Android 앱 매니페스트에 `INTERNET` 권한을 선언하지 않으며, 라이브러리가 추가하는 네트워크·위치 권한도 제거합니다.
- 따라서 어떤 정보도 개발자나 제3자에게 전송·제공·판매되지 않습니다.
- 앱에는 광고가 없고, 이용자의 관심사나 행동을 추적하지 않습니다.

## 4. 앱이 사용하는 권한과 목적

| 권한 | 사용 목적과 범위 |
| --- | --- |
| 카메라 (`CAMERA`) | 사진 촬영을 위해서만 사용합니다. 촬영한 영상은 기기 안에서만 처리되며 어디에도 전송되지 않습니다. |
| 저장 공간 (`WRITE_EXTERNAL_STORAGE`, Android 8~9 한정) | Android 10 이상에서는 저장 권한 없이 시스템 `MediaStore`를 통해 이용자의 갤러리 앱에 바로 저장합니다. Android 8~9(구버전)에서만 갤러리 저장을 위해 이 권한을 요청합니다. |

- 앱은 **위치, 연락처, 마이크, 통화 기록, 사진 보관함 전체 접근(`READ_MEDIA_IMAGES` 등)** 권한을 요청하지 않습니다.
- 자동 네 컷 안내 음성은 기기에 내장된 한국어 TTS 엔진만 사용하며 인터넷 연결을 쓰지 않습니다. 앱은 마이크를 사용하지 않습니다.
- 권한은 언제든 기기 설정에서 철회할 수 있으며, 카메라 권한을 허용하지 않으면 촬영 기능만 사용할 수 없습니다.

## 5. 사진 처리와 저장 위치

- 사진의 필터 처리, 템플릿 합성 등 **모든 처리는 기기 안에서만** 이루어집니다(100% 온디바이스).
- 완성된 이미지는 이용자의 갤러리(`MediaStore`)에만 저장됩니다. 앱 전용 서버나 클라우드 저장소는 없습니다.
- 앱은 자동 백업을 사용하지 않도록 설정(`allowBackup=false`)되어 있어, 앱 데이터가 클라우드 백업으로 올라가지 않습니다.
- 갤러리에 저장된 이미지는 이용자가 직접 관리하고 삭제할 수 있습니다.

## 6. 아동의 개인정보

- 앱은 아동을 포함한 **누구의 개인정보도 수집하지 않습니다.**
- 만 13세 미만 아동의 개인정보를 의도적으로 수집·요청·전송하는 기능이 없으며, 부모의 동의가 필요한 개인정보 처리도 없습니다.
- 앱에는 계정, 채팅, 소셜 기능, 온라인 콘텐츠, 인앱 결제가 없습니다.

## 7. 이용자의 권리와 문의

- 앱이 개인정보를 보유하지 않으므로 열람·정정·삭제·처리 정지 요청의 대상이 되는 정보가 없습니다.
- 다만 궁금한 점이나 요청 사항이 있으면 아래 이메일로 문의해 주세요. 확인되는 대로 성실히 답변드리겠습니다.

## 8. 방침의 변경

- 앱 기능이나 관련 법령이 바뀌면 이 방침을 개정할 수 있습니다. 변경 시 이 페이지에 개정 내용과 시행일을 게시하며, 중요한 변경은 앱 업데이트 정보 또는 이 페이지를 통해 안내합니다.
- 이 방침의 시행일은 2026년 12월 26일입니다.

## 9. 연락처

- **개발자:** 잉구탱구 (개인 개발자)
- **이메일:** kig2929kig@gmail.com
- **앱:** 먹지캠 (MEOKJI — Analog Ink Camera)
- **패키지:** `com.ingutengu.meokjicam`

---

---

## MEOKJI — Analog Ink Camera: Privacy Policy

**Effective date:** December 26, 2026
**App:** MEOKJI — Analog Ink Camera (먹지캠) · `com.ingutengu.meokjicam`
**Developer:** 잉구탱구 (Ingutangu) · **Contact:** kig2929kig@gmail.com

> **MEOKJI does not collect any personal data.** It is a 100% offline camera app that turns your photos into print-like art (receipts, tickets, newspapers, postcards, cards, and more). Capture, editing and saving all happen only on your device.
>
> **Key summary:** No collection · No transmission · No ads · No third-party SDKs · No account or login · No INTERNET permission

## 1. Purpose and Scope

This privacy policy applies to the mobile app **MEOKJI — Analog Ink Camera** ("the App"), provided on Google Play by the developer 잉구탱구 ("the Developer"). The App is designed so that it collects, stores and transmits no personal data at all. This policy explains which permissions the App uses and where your photos are processed.

## 2. Personal Data We Collect — None

- The App does **not collect any personal information**, including name, email address, phone number, contacts, location, device identifiers or account information.
- There is no sign-up, login or account, and the App never asks for information that could identify you.
- Text you type inside the App (titles, memos, dates, business-card details) is **rendered only on your device** into an image and is never sent anywhere.
- The App includes **no third-party SDKs** — no analytics, no advertising, no crash reporting, no social login.
- The Google Play "Data safety" section declares that the App **collects and shares no data**.

## 3. Transmission and Sharing — None

- The App does not communicate with any server. It does not declare the `INTERNET` permission in its Android manifest, and network or location permissions added by libraries are removed.
- No information is transmitted to, shared with, or sold to the Developer or any third party.
- The App contains no ads and does not track your interests or behavior.

## 4. Permissions the App Uses and Why

| Permission | Purpose and scope |
| --- | --- |
| Camera (`CAMERA`) | Used only to take photos. Captured images are processed solely on the device and are never transmitted. |
| Storage (`WRITE_EXTERNAL_STORAGE`, Android 8–9 only) | On Android 10 and later, the App saves directly to your gallery through the system `MediaStore` without any storage permission. Only on Android 8–9 (older versions) is this permission requested for gallery saving. |

- The App does **not** request location, contacts, microphone, call logs, or broad photo-library access (`READ_MEDIA_IMAGES`, etc.).
- Auto four-cut voice prompts use only the Korean text-to-speech engine built into your device and never use an internet connection. The App does not use the microphone.
- You can revoke permissions at any time in your device settings. If camera permission is denied, only the capture function is unavailable.

## 5. Photo Processing and Storage

- All processing — filters, template compositing, and so on — happens **only on your device** (100% on-device).
- Finished images are saved only to your gallery (`MediaStore`). There is no app server or cloud storage.
- Automatic backup is disabled (`allowBackup=false`), so app data is not uploaded to cloud backup.
- Images saved to your gallery can be managed and deleted by you at any time.

## 6. Children's Privacy

- The App collects **no personal data from anyone, including children**.
- There is no feature that intentionally collects, requests or transmits personal data from children under 13, and no processing that requires parental consent.
- The App has no accounts, chat, social features, online content or in-app purchases.

## 7. Your Rights and Contact

- Because the App holds no personal data, there is no data subject to access, correction, deletion or restriction requests.
- If you have any questions or requests, please email us at the address below and we will respond in good faith as soon as we can.

## 8. Changes to This Policy

- If app features or applicable laws change, we may revise this policy. Any changes will be posted on this page together with the effective date, and material changes will be announced through app update notes or this page.
- The effective date of this policy is December 26, 2026.

## 9. Contact

- **Developer:** 잉구탱구 (Ingutangu), independent developer
- **Email:** kig2929kig@gmail.com
- **App:** MEOKJI — Analog Ink Camera (먹지캠)
- **Package:** `com.ingutengu.meokjicam`
