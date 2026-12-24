# 카본 대조 검수 결과: 칠은영쌤이필요해

- 확인일: 2026-12-23(수)
- 기준: [Carbon 대조표](../../flashcards/docs/Carbon-checklist.md)의 공통 기본값(1장)과 부품별 값(2장). 플래시카드 전용 예외(보라색, 태그 12px, 최소 16px)는 적용하지 않았다.
- 방법: `src/style.css`·`src/phase2.css`의 값 집계, 로컬 화면(기타, 문장 카드, Step1~3)의 컨트롤 크기 측정.
- 확인하지 않은 것: 관리자 화면, 휴대폰 폭, 검색 결과·상세 화면의 측정, Carbon 공식 사이트 재확인.
- 결론: **부분 반영.** Carbon을 디자인 시스템으로 적용한 상태는 아니고, 일부 값만 맞는다.

## 2026-12-23(수) 수정 반영

- 고친 것: 1 `관리자` 글자색(`--body`), 2 굵기 500(400 또는 600), 3·4 누르는 높이 48px(`--control-height-lg`), 5 간격(`--space-*`), 8 전환 시간(`--duration-slow`, 240ms). 토큰은 `src/tokens.css`에 있고 이름은 플래시카드와 같다.
- 같은 거리인 간격은 작은 쪽으로 맞췄다(10→8, 20→16, 28→24).
- 감정 선택 칸은 카드(Carbon tile, 최소 64px·여백 16px)로 본다. 높이 96px·여백 16px이라 기준 안이다.
- 남은 것: 6 문장 카드의 감정 태그, 7 주 버튼 좌우 여백, 9 글자 크기, 10 흰색 직접 입력, 모서리·입력창.
- 아래 표는 수정 전 검수 결과다.

## 버튼·카드 종류 맞춤 (2026-12-23(수))

근거: Carbon [버튼 지침](https://carbondesignsystem.com/building-blocks/core/components/button/guidelines), [타일 규격](https://carbondesignsystem.com/building-blocks/core/components/tile/specifications). 클래스 이름은 그대로 두고 모양만 맞췄다.

| 화면 부품 | 클래스 | Carbon 종류 |
| --- | --- | --- |
| 주 버튼 | `.primary` | primary |
| 테두리 버튼, `뒤로` | `.secondary`, `.stop-button` | tertiary (Carbon secondary는 단독·긍정 동작에 쓰지 않음) |
| 글자 버튼 | `.text-button` | ghost (밑줄 없음) |
| 감정 선택 칸 | `.chip` | selectable tile (옅은 면, 선택은 테두리와 ✓) |
| 문장 카드, 검색 결과 | `.quote-page`, `.result-item` | base tile (옅은 면, 테두리·둥근 모서리 없음) |

남긴 차이: 주 버튼 글자는 가운데 정렬(Carbon은 왼쪽), 선택 테두리는 브랜드색.

## 상태 효과 (2026-12-23(수))

- 기준: [Carbon 대조표](../../flashcards/docs/Carbon-checklist.md) 4장. 올림·누름·비활성·포커스를 `src/style.css` 맨 아래에 모았고 색은 `src/tokens.css`에 있다.
- 토큰의 실제 색은 Carbon 단계에 맞춰 상담소 색으로 정한 것이다(Carbon 파란색 값을 옮기지 않았다).
- 공통 [컬러 체계](../../.claude/references/color-system.md)는 hover에 색을 바꾸지 않고 누름을 brand-80으로 두지만, 대표님 지시로 Carbon을 따라 hover는 반 단계 진한 `brand-70-hover`(#446F55), 누름 brand-80이다.
- 확인하지 않은 것: 관리자 화면, 휴대폰에서 실제로 누른 모습, 상단 메뉴 링크의 올림 효과.

## 나머지 부품 (2026-12-23(수))

| 화면 부품 | Carbon 종류 |
| --- | --- |
| 입력창, 긴 글 입력, 선택 목록 | text input, select (브라우저 기본 select 유지) |
| 검색창 | search |
| 체크박스 | checkbox 16px |
| 관리자 탭 | line tabs |
| 관리자 팝업, 스크립트 창 | modal |
| 안내·오류 줄 | inline notification (low contrast) |
| 태그, 배지 | read-only tag |
| KO·EN | content switcher (low contrast) |
| 상단 메뉴, 검색 아이콘 | ghost와 같은 올림·누름 |

- 맞추지 않은 것: 파일 올리기 영역, 문장 목록(`.record`), 호흡 원(Carbon에 없음).
- 확인하지 않은 것: 관리자 화면(로그인 필요), 휴대폰 폭.

## 스크립트 팝업 (2026-12-24(목))

- 기준: [Carbon 대조표](../../flashcards/docs/Carbon-checklist.md) 팝업 규칙, Carbon 팝업 [지침](https://carbondesignsystem.com/building-blocks/core/components/modal/guidelines)·[규격](https://carbondesignsystem.com/building-blocks/core/components/modal/specifications)·[접근성](https://carbondesignsystem.com/building-blocks/core/components/modal/accessibility), 공식 `_modal.scss`(2026-12-24(목) 확인).
- 종류: passive(읽기만 하는 팝업).
- 방법: 폭 375×667과 1280×800에서 열어 값을 재고 `Esc`·닫기를 눌렀다. 바깥 누름은 코드로 확인했다. 실제 휴대폰과 화면 낭독기는 확인하지 않았다.

| 항목 | 현재 | Carbon | 판정 |
| --- | --- | --- | --- |
| 닫기 방법 | X, 바깥 누름, `Esc`. 아래 버튼 없음 | 같음 | 맞음 |
| 닫기 버튼 | 48×48, 아이콘 16, 오른쪽 위, 올림 `--layer-hover` | 같음 | 맞음 |
| 제목 | 20px·400, 위·왼 16px, 아래 16px | heading-03, 16px | 맞음 |
| 본문 좌우 | 16px | 16px | 맞음 |
| 면·테두리·가림 | 흰 면, 1px 옅은 선, 반투명 가림 | layer, border-subtle, overlay | 맞음 |
| 긴 본문 | 머리는 고정, 본문 스크롤, 가로 스크롤 없음 | 같음 | 맞음 |
| 이름표·초점 | `aria-label`=제목, 초점이 팝업 안에 머묾, 닫으면 스크립트 버튼으로 돌아옴 | 같음(돌아오기는 적혀 있지 않음) | 맞음 |
| 본문 글자 | 16px | 14px | 정해 둔 예외 |
| 열 때 초점 | 팝업 상자 | 닫기 X | 어긋남 |
| 넓은 화면 폭 | 480px 고정 | 크기별 비율(sm은 672px~ 60%, 1056px~ 42%, 1312px~ 36%) | 어긋남 |
| 아래 여백 | 16px | 48px(`--space-09`) | 어긋남 |
| 순서 표시(`1/5번째`) 글자 | 13.3px(브라우저 기본 `small`) | label-01 12px 등 정해진 단계 | 어긋남 |
| 아래쪽 흐림 | 없음 | 더 있으면 본문 아래를 흐리게 함 | 어긋남 |
| 뒤 화면 스크롤 | 잠그지 않음 | 잠금 | 어긋남 |
| 여닫는 움직임 | 없음 | 흐려지며 24px 내려옴 | 어긋남 |

- Carbon 규칙은 아니지만 확인한 것: 마지막 질문에서 열면 지금 질문(`5/5`)이 375×667 화면 맨 아래(위에서 650px)에 걸려 내려야 읽힌다.

## 맞는 것

| 항목 | 현재 |
| --- | --- |
| 헤더 메뉴 높이 | 48px |
| 글자 버튼 높이 | 40px |
| 검색 입력 높이·글자 | 40px, 14px |
| 굵기 400·600 | 본문 400, 선택 메뉴 600 |
| 포커스 표시 | 2px 브랜드색 외곽선 |
| 색 | 브랜드·회색은 토큰(`src/tokens.css`) |

## 어긋나는 것

| 순위 | 항목 | 현재 | Carbon | 권장 |
| --- | --- | --- | --- | --- |
| 1 | `관리자` 링크 글자 대비 | `muted-soft`, 흰 배경 약 2.1:1 | 읽는 글자 4.5:1 | `--body`로 바꾼다(접근성) |
| 2 | 굵기 500 | 10곳(버튼, 감정 칸, 메뉴 등) | 300·400·600 | 400 또는 600 |
| 3 | 주 버튼 높이 | 50px(기타), 56px(Step1~3) | 32·40·48, 큰 것 64 | 48px로 통일 |
| 4 | 누르는 작은 버튼 | 44px(언어, 관리자, 음성, 스크립트) | 40·48 | 48px |
| 5 | 간격 | 10px 9곳, 20px 11곳, 28px 6곳, 그 밖 5·6·9·14·22·56·58·76·100px | 2·4·8·12·16·24·32·40·48·64·80·96·160 | 가까운 단계로 |
| 6 | 감정 태그 | 높이 29px, 각진 모서리, 좌우 10px | 18·24·32px, 모서리 16px, 좌우 8~12px | 24px, 모서리 16px. 글자는 프로젝트 최소 14px 유지 |
| 7 | 주 버튼 좌우 여백 | 24/24px | 아이콘 없으면 16/64px | 가운데 정렬 버튼은 예외로 둘지 결정 |
| 8 | 화면 전환 시간 | 320ms | 240 또는 400ms | 240ms |
| 9 | 글자 크기 | 30px·40px 일부 | Carbon 제목 단계 | 28·32px 등으로 |
| 10 | 흰색 직접 입력 | `#fff` 4곳 | 토큰 | `--neutral-0` |

## 대표님이 정한 값(고치지 않음)

| 항목 | 값 |
| --- | --- |
| 카드 좌우·아래·태그 간격 | 60px, 136px, 20px(Carbon 간격 단계에 없음) |
| 감정 선택 칸 | 높이 96px의 큰 칸 |
| 글꼴 | Pretendard |

## 따로 판단할 것

- 모서리: 감정 칸·검색창 6px, 버튼 0px, 둥근 버튼 50%가 섞여 있다. 대조표에는 태그 외 모서리 값이 없다. 프로젝트 기준을 하나 정한다.
- 입력창: Carbon은 아래 선 1px, 현재는 네 변 테두리다.
- 자동 검사: 플래시카드의 `check-carbon.mjs` 같은 검사는 이 프로젝트에 없다.
