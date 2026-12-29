---
title: "자라용 개인정보처리방침"
meta_title: ""
description: "자라용(Jarayong, com.ingutengu.jarayong)은 개인정보를 수집·전송하지 않습니다. 100% 오프라인 키 성장·습관 기록 앱의 공식 개인정보처리방침 (한국어 · English)."
date: 2026-12-29T16:30:00+09:00
image: "/images/jarayong-privacy-policy-cover.png"
categories: ["자라용"]
authors: ["잉구탱구"]
tags: ["개인정보처리방침", "자라용", "Jarayong"]
draft: false
---

**시행일:** 2026년 12월 29일
**서비스명:** 자라용 (Jarayong) · `com.ingutengu.jarayong`
**운영자:** 잉구탱구 (개인 개발자) · **문의:** kig2929kig@gmail.com

> **자라용은 이용자의 개인정보를 수집하지 않습니다.** 아이의 키·습관 기록을 가상 펫과 함께 돌보는 100% 오프라인 Android 앱이며, 입력한 모든 기록은 이용자의 기기 안에만 저장됩니다.
>
> **핵심 요약:** 수집 없음 · 서버 전송 없음 · 광고 없음 · 제3자 SDK 없음 · 계정·로그인 없음 · 인터넷 권한 없음

## 1. 목적과 적용 범위

이 개인정보처리방침은 운영자 잉구탱구(이하 "운영자")가 Google Play 스토어를 통해 제공하는 모바일 앱 **자라용**(이하 "앱")에 적용됩니다. 앱은 아이의 성장과 수면·식사·운동 습관 기록을 보호자가 기기 안에서 관리하도록 돕는 서비스입니다. 운영자는 앱이 어떤 개인정보도 수집·전송하지 않도록 설계했으며, 이 방침은 앱이 기기 안에서 무엇을 저장하고 어떤 권한을 사용하는지 투명하게 안내합니다.

## 2. 수집하는 개인정보 — 없음

- 앱은 이름, 이메일 주소, 전화번호, 연락처, 위치, 기기 식별자, 계정 정보 등 **어떠한 개인정보도 수집하지 않습니다.**
- 회원가입·로그인·계정이 없으며, 서버와 통신하지 않습니다. Android 앱 매니페스트에 `INTERNET` 권한을 선언하지 않고, 라이브러리가 추가하는 네트워크·위치 권한도 제거합니다.
- 앱은 분석(애널리틱스)·광고·크래시 리포팅·소셜 로그인 등 **제3자 SDK를 포함하지 않습니다.** 현재 앱에 포함된 외부 라이브러리는 `androidx.webkit:webkit 1.12.1`과 `androidx.activity:activity-ktx 1.13.1`(둘 다 Apache License 2.0)뿐입니다.
- 어떤 정보도 운영자나 제3자에게 전송·제공·판매되지 않으며, 이용자의 관심사나 행동을 추적하지 않습니다.
- Google Play의 "데이터 보안" 섹션에도 앱이 수집하거나 공유하는 데이터가 **없음**으로 신고할 수 있도록 설계되어 있습니다.

## 3. 기기 안에 저장되는 항목

앱은 아래 항목을 **이용자의 기기 내부에만** 저장합니다. 이 정보는 외부로 전송되지 않으며, 운영자는 이 정보를 볼 수 없습니다.

- 아이 별명, 생년월일, 성별, 학년, 부모 키(선택), 메모(보호자가 입력한 경우)
- 키·몸무게 측정 기록과 측정 시각
- 수면·식사·운동 기록, 오늘 고른 목표, 보호자의 응원 한 줄, 기상 알람 설정, 배경 테마, 터치 진동 설정
- 자라용의 성장 단계·연속 일수 등 앱이 계산한 상태 값

저장 위치와 삭제 방법:

- 기록은 앱의 WebView 로컬 저장소(`localStorage`, 저장 키 `kimong.v1`·`kimong.v1.bak`)와 앱 전용 내부 저장소의 백업 파일(`kimong-backup.json`)에만 저장됩니다. 홈 화면 위젯도 같은 내부 파일을 읽어 표시합니다.
- 앱은 자동 클라우드 백업을 사용하지 않도록 설정(`allowBackup=false`)되어 있어, 앱 데이터가 구글 클라우드나 다른 기기로 올라가지 않습니다.
- **앱을 삭제하면** 기기에 저장된 모든 기록·백업 파일이 함께 삭제됩니다. 앱 안의 설정 > **모든 기록 초기화**를 사용하면 앱을 삭제하지 않고도 기록·백업 파일을 즉시 지울 수 있습니다.
- 설정 > 기록 관리의 **백업 파일 저장**은 이용자가 직접 고른 위치에 JSON 파일을 만드는 기능이며, 그 파일의 보관·삭제는 이용자가 관리합니다. **백업 파일 불러오기**는 이용자가 고른 파일만 시스템 문서 선택기를 통해 읽습니다(별도 저장소 권한 없음).

## 4. 앱이 사용하는 권한과 목적

| 권한 | 사용 목적과 범위 |
| --- | --- |
| `com.android.alarm.permission.SET_ALARM` | 수면 기록을 저장한 뒤 **기상 알람을 맞출지 이용자가 확인했을 때**, 기본 시계 앱의 알람 추가 화면에 시각·문구를 전달하기 위해서만 사용합니다. 일반(설치 시 자동) 권한으로 런타임 팝업이 없으며, 실제 알람 저장은 기본 시계 앱에서 이용자가 직접 누릅니다. |

- 앱은 **알림(`POST_NOTIFICATIONS`), 인터넷(`INTERNET`), 위치, 카메라, 마이크, 연락처, 저장소** 권한을 요청하지 않습니다.
- 터치 진동은 Android의 `performHapticFeedback`으로만 동작하며 `VIBRATE` 권한을 사용하지 않습니다.
- 성장 리포트 인쇄·PDF 저장은 Android 시스템 인쇄 프레임워크만 사용하며 저장소 권한을 요청하지 않습니다.
- 백업 내보내기·불러오기는 Android 시스템 문서 선택기(SAF)를 사용하므로 저장소 권한이 필요 없습니다.
- 권한은 언제든 기기 설정 > 앱 > 자라용에서 확인·변경할 수 있습니다. `SET_ALARM`은 일반 권한이라 사용자가 허용 대화상자를 거치지 않으며, 기상 알람 기능을 쓰지 않으면 앱이 시계 앱을 호출하지 않습니다.

## 5. 아동의 개인정보 (Google Play Families 대응)

- 앱은 아동을 포함한 **누구의 개인정보도 온라인으로 수집하지 않습니다.** 아이의 별명·생년월일·성장 기록은 보호자가 같은 기기 안에 입력하고 기기에만 남습니다.
- 앱은 서버·계정·채팅·소셜 기능·광고·인앱 결제·맞춤형 광고를 포함하지 않으므로, **법정대리인의 동의가 필요한 온라인 개인정보 수집이 없습니다.**
- 만 14세 미만 아동의 개인정보를 수집·이용·제3자 제공하는 기능이 없으며, Google Play의 아동 대상 앱 정책(Families)에서 요구하는 광고·수집 제한을 원천적으로 충족합니다.
- 앱에서 아이 관련 정보를 입력하는 것은 보호자(이용자) 본인의 판단으로 기기 안에 기록하는 것이며, 외부로 나가지 않습니다.

## 6. 정보의 전송 및 제3자 제공 — 없음

- 앱은 서버와 통신하지 않으며, 어떤 정보도 운영자나 제3자에게 전송·제공·판매되지 않습니다.
- 앱은 인터넷 연결을 사용하지 않도록 `usesCleartextTraffic="false"`로 설정되어 있고 `INTERNET` 권한이 없습니다.
- 앱에는 광고가 없고, 이용자의 관심사나 행동을 추적하지 않습니다.

## 7. 공공데이터 출처

- **교육부, 2025년 학생 건강검사 표본통계 결과 공개** (2026년 4월 28일) — **공공누리 제1유형(출처표시)** 자료의 통계 수치만 추출해 앱 자체의 표와 차트로 가공했습니다. 원 기관의 보증이나 승인을 의미하지 않습니다.
- **질병관리청·대한소아청소년과학회 「2017 소아청소년 성장도표」** — BMI·신장 백분위 참고표의 대표 연령 근사 어림값으로만 활용합니다.
- 이러한 통계와 참고표는 아이 한 명의 진단·판정이 아니라 참고용 정보입니다. 자라용은 동일인 장기 추적 자료나 의학적 백분위 판정을 제공하지 않습니다.

## 8. 비의료기기 고지

- **자라용은 의료기기가 아니며 질환의 진단·치료·예방을 제공하지 않습니다.**
- 성장 리포트, 예상 성인 키 참고치, BMI·신장 백분위 참고값, 수면·운동 안내는 모두 참고용 정보이며 의학적 진단·처방을 대신하지 않습니다.
- 아이의 성장이나 건강이 걱정되면 소아청소년과 등 전문가와 상담해 주세요.

## 9. 이용자의 권리와 문의

- 앱은 개인정보를 보유하지 않으므로 열람·정정·삭제·처리 정지 요청의 대상이 되는 정보가 운영자에게 없습니다. 기기 안의 기록은 설정 > 모든 기록 초기화 또는 앱 삭제로 언제든 직접 지울 수 있습니다.
- 다만 궁금한 점이나 요청 사항이 있으면 아래 이메일로 문의해 주세요. 확인되는 대로 성실히 답변드리겠습니다.

## 10. 방침의 변경

- 앱 기능이나 관련 법령·정책이 바뀌면 이 방침을 개정할 수 있습니다. 변경 시 이 페이지에 개정 내용과 시행일을 게시하며, 중요한 변경은 앱 업데이트 정보 또는 이 페이지를 통해 안내합니다.
- 이 방침의 시행일은 2026년 12월 29일입니다.

## 11. 연락처

- **운영자:** 잉구탱구 (개인 개발자)
- **이메일:** kig2929kig@gmail.com
- **서비스명:** 자라용 (Jarayong)
- **패키지:** `com.ingutengu.jarayong`

---

## Jarayong — Privacy Policy (English Summary)

**Effective date:** December 29, 2026
**App:** Jarayong (자라용) · `com.ingutengu.jarayong`
**Developer:** 잉구탱구 (Ingutangu), independent developer · **Contact:** kig2929kig@gmail.com

> **Jarayong does not collect any personal data.** It is a 100% offline Android app that helps a parent track a child's height and sleep, meal and exercise habits together with a virtual pet. Everything you enter stays only on your device.
>
> **Key summary:** No collection · No server transmission · No ads · No third-party SDKs · No account or login · No INTERNET permission

- **Personal data we collect: None.** The app has no sign-up, login, account, analytics, advertising, crash-reporting or social SDK. The only third-party libraries are `androidx.webkit:webkit 1.12.1` and `androidx.activity:activity-ktx 1.13.1` (both Apache License 2.0).
- **Data stored on your device only:** child's nickname, birth date, sex, grade, optional parent heights and memo; height and weight measurements; sleep, meal and exercise logs; daily goal; a short cheer message; alarm setting; theme and haptics setting. Stored in the app's WebView `localStorage` (`kimong.v1`, `kimong.v1.bak`) and an app-private file `kimong-backup.json`. Cloud backup is disabled (`allowBackup=false`). All data is deleted immediately by uninstalling the app or using Settings > Reset all records. A JSON backup export is written only to a location the user chooses.
- **Permission used:** `com.android.alarm.permission.SET_ALARM` (one normal permission) — only to pass the wake-up time to the device's default clock app when the user confirms setting a morning alarm. No notification, INTERNET, location, camera, microphone, contacts or storage permissions are requested.
- **Children's privacy:** The app collects no personal data online from anyone, including children. There is no online collection requiring parental consent, and no ads, chat, social features or in-app purchases.
- **Public data source:** Ministry of Education (교육부), 2025 Student Health Examination Sample Statistics (April 28, 2026), Korea Open Government License Type 1 (attribution). Not endorsed by the source agency.
- **Not a medical device:** Jarayong is not a medical device and does not diagnose, treat or prevent any disease. Growth reports and estimated-height or BMI references are for general information only.
- **Contact:** kig2929kig@gmail.com
