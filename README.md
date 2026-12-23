# 칠은영쌤이필요해 — Phase 1 / Phase 2

> 문서 상태: 이 README는 기존 구현·운영 이력을 보존한다. 현재 기준은 [제품 요구사항](docs/prd.md), [운영·배포·검증](docs/operations.md), [프로젝트 디자인 기준](docs/design-project.md)과 실제 코드·설정이다. 공통 작업 규칙은 [공통 AI 프로젝트 가이드](../.claude/common/README.md)를 따른다.
>
> 2026-12-22 컨셉 변경: 공황장애·불안 증상이 온 상황에서 쓰는 심신 안정 서비스로, 메뉴 4개(호흡·감각·CBT·문장)를 계획 중이다. 구현 전이며 아래 내용은 지금의 `문장` 기능에 대한 기록이다.

2026-11-06: Phase 2를 로컬 코드에 구현했어요. 이전에 요청한 로고 중앙 정렬·관리자 글자색·600px 카드·본문 전용 슬라이드·920px 툴바 안쪽 너비도 유지했어요. 운영 사이트 배포는 이전 보류 상태를 유지해요.

2026-11-05 연결: Firebase 프로젝트 `feelings-b08f3`의 서울 리전 데이터베이스에 문장 78개(공개 69개·비공개 9개), 감정 31개를 등록하고 보안 규칙을 적용했어요. GitHub 저장소는 `realbeginnerr/feelings`예요. 원본 `01.csv`는 비공개 문장을 포함하므로 Git 추적에서 제외하며, 공개 저장소의 CI에서는 원본 데이터 파일 검증 한 개를 건너뛰어요. 나머지 단위·화면 테스트는 그대로 실행돼요.

감정을 여러 개 선택하면 관리자가 연결한 감정 태그가 많이 일치하는 문장부터 보여주는 모바일 우선 웹사이트예요. React, TypeScript, Vite, Firebase Authentication, Cloud Firestore를 사용해요. GitHub Pages용 정적 빌드를 제공해요.

## 구현 범위

- 감정 다중 선택 및 직접 일치 개수 기반 추천, 동점 무작위 정렬, 탐색 중 순서 유지
- 세로 스크롤 문장 뷰어, 긴 원문 전체 표시, 등록된 번역·출처 표시
- 직접 일치 문장이 없을 때 관리자가 지정한 Big 3에 따른 대체 추천
- Google 로그인: 검증된 `hijmjo@gmail.com`만 관리자 권한 허용
- 관리자 문장 등록·검색·편집·삭제, 감정/공개 상태 필터, 공개·비공개 전환
- 감정 태그 생성·편집·활성화·비활성화·삭제 및 Big 3 복수 지정
- CSV 열 매핑, 미리보기, 오류/경고 구분, 행 제외, 원문 언어 수동 확인, 최종 등록
- 트랜잭션 기반 중복 등록 방지와 태그별 연결 문장 수 관리

Phase 2에 추가한 기능은 다음과 같아요.

- 감정 선택 없이 공개 문장만 무작위로 탐색
- 현재 추천 결과의 전체 목록: 순서를 유지하고 페이지당 20개씩 표시
- 목록에서 선택한 문장의 뷰어 위치로 이동, 읽던 스크롤 위치로 복귀
- 감정 변경 다이얼로그 / 모바일 바텀시트: 취소 시 목록과 위치 유지, 적용 시 새 추천 시작
- 마지막 카드 아래 ‘새 순서로 계속 읽기’: 점수 우선순위를 지키면서 새 순서 생성, 가능한 경우 마지막·첫 문장 중복 방지
- 문장별 링크 복사 및 직접 열기, 클립보드 접근 실패 시 수동 복사
- 한국어·영어 인터페이스: 방문자와 관리자 화면, 언어 설정 로컬 저장, 등록된 번역만 표시

공유 URL은 GitHub Pages의 서버 라우팅 제약을 고려해 `https://realbeginnerr.github.io/feelings/#/quotes/{quoteId}` 형식을 사용해요. 앱 경로는 `#/read`, `#/list`, `#admin`이에요. 비공개·삭제된 문장은 상세 화면에서도 숨겨요. 원문과 번역, 감정 분류는 자동 생성하지 않아요. 영어 감정 이름이 없으면 한국어 이름으로 표시해요. 새로고침 시 언어 설정은 유지하고 감정 선택과 추천 순서는 새로 시작해요. 감정 기록을 영구 저장하지 않아요.

Phase 3의 통계·XLSX는 아직 포함하지 않았어요. 선택 횟수 통계가 없는 현재 감정은 인터페이스 언어의 이름순이에요.

## 확정한 데이터 정책

`01.csv`는 78개 문장, 31개 감정 키워드를 담고 있어요. 감정이 있는 69개는 공개, 감정 없는 9개는 비공개 초안으로 가져와요. 문장 원문과 키워드는 변경하지 않아요. 신규 태그의 Big 3와 영어 이름은 비워 두며 추론하거나 번역하지 않아요. Big 3가 비어 있으면 직접 일치 추천만 가능해요.

사용자 요청에 따라 CSV 가져오기는 공개 허용(`copyrightStatus: approved`)으로 저장해요. 개별 신규 등록은 비공개·미확인에서 시작하며, 관리자가 공개 허용 및 감정을 지정한 뒤 공개할 수 있어요. 원문 언어는 CSV 미리보기나 편집 화면에서 확인해요. 미확인으로 두어도 원문을 표시할 수 있어요.

## 로컬 실행

Node.js 24 이상을 권장해요.

```powershell
npm ci
npm run dev -- --port 5174
```

`http://127.0.0.1:5174/`에서 확인해요. Firebase 설정이 없으면 개발 서버에서만 실제 CSV의 공개 문장 69개를 읽는 미리보기를 제공해요. 관리자 저장과 로그인은 사용할 수 없어요. 비공개 9개는 미리보기 코드에 포함하지 않았으며, 배포 빌드에는 미리보기 데이터 전체가 포함되지 않아요. 실제 Firebase에 데이터가 자동으로 업로드되지는 않아요.

## Firebase 연결 — 설정 수신 후 진행할 부분

1. `.env.example`을 `.env.local`로 복사하고 기존 Firebase 웹 앱 설정의 `apiKey`, `authDomain`, `projectId`, `appId`를 대응되는 변수에 입력해요. 웹 앱 설정을 사용하며 서비스 계정 키는 필요하지 않아요.
2. Firebase Authentication에서 Google 로그인을 활성화해요. 승인된 도메인에 `127.0.0.1`, `localhost`, 배포에 사용할 GitHub Pages 호스트를 추가해요.
3. Firestore 데이터베이스를 준비해요. 앱은 `counselQuotes`, `counselTags`, `counselQuoteKeys` 컬렉션만 사용해요.
4. **같은 Firebase 프로젝트에 기존 서비스가 있으면 `firestore.rules` 전체를 그대로 덮어쓰지 마세요.** 기존 규칙 안에 상담소의 함수와 세 컬렉션의 match 블록을 병합해요. 기존의 전역 `allow read, write: if true` 같은 규칙이 상담소 경로에도 적용되지 않는지 확인해요. Firestore는 일치하는 규칙 중 하나가 허용하면 접근을 허용해요. 현재 파일은 독립 프로젝트용으로 기본 접근을 거부하며, 다른 서비스의 접근 규칙을 포함하지 않아요.
5. 규칙 병합을 확인한 뒤 기존 프로젝트 ID를 명시하여 배포해요. 예: `firebase deploy --only firestore:rules --project YOUR_PROJECT_ID`. 이 작업은 아직 실행하지 않았어요.
6. 개발 서버를 다시 시작해요. `/#admin`에서 지정된 Google 계정으로 로그인하고 CSV 가져오기에서 `01.csv`를 선택해요. 미리보기를 검토하고 확인 후 등록하면 78개가 저장돼요.

관리자 권한은 클라이언트 표시와 별개로 Firestore 서버의 규칙에서 이메일·이메일 검증·Google 로그인 제공자를 확인해요. 공개 쿼리는 공개 상태와 공개 허용 상태로 제한하며, 비공개 문장과 중복 방지 키는 관리자만 읽을 수 있어요. Firebase 연결이 실패하면 미리보기로 조용히 전환하지 않고 오류를 표시해요.

## 데이터 스키마

| 컬렉션 | 주요 필드 |
| --- | --- |
| `counselQuotes/{UUID}` | `originalText`, `originalLanguage`, `translationKo`, `translationEn`, `author`, `sourceTitle`, `sourceUrl`, `emotionTagIds: string[]`, `importedBig3Ids: string[]`, `status: draft/published`, `copyrightStatus: unreviewed/approved/restricted`, `createdAt`, `updatedAt` |
| `counselTags/{id}` | `nameKo`, `nameEn`, `big3Ids: string[]`, `isActive: boolean`, `quoteCount: number` |
| `counselQuoteKeys/{SHA256}` | 공백 정규화한 원문의 SHA-256 키, `quoteId`, `active`. 중복 제출을 트랜잭션에서 차단하는 관리자 전용 내부 자료 |

각 문서에 `id`도 저장해요. 날짜는 ISO 8601 문자열이에요. Big 3 값은 `Balance`, `Dominance`, `Stimulance`이며 나중에 입력할 수 있도록 빈 배열을 허용해요. 태그가 연결된 문장이 있으면 삭제를 차단하고 문장에서 감정을 먼저 재지정하도록 해요. 문장은 수정해도 UUID를 유지하고 삭제 후 새로 등록하면 새 UUID를 발급해요. 입력은 일반 텍스트로 렌더링하며 출처는 HTTP/HTTPS만 허용해요.

기존 CSV 두 열(`문장`, `해소 대상 감정`)과 PRD의 세 열(`문장 내용`, `림빅맵 중 어디에 해당하는지`, `구체적 키워드`)을 지원해요. CSV 인용 규칙을 Papa Parse로 처리하고, 태그는 쉼표만 구분자로 써요. 원본 Big 3는 `importedBig3Ids`로 보존하며 기존 태그 연결과 불일치하면 경고해요. 한 파일 최대 5MB, 한 등록 트랜잭션 최대 450회 쓰기를 적용해요. 오류가 있는 행은 등록에서 제외돼요.

## GitHub Pages — 저장소 수신 후 진행할 부분

저장소는 아직 연결하지 않았어요. `.github/workflows/pages.yml`은 수동 실행용 배포 워크플로예요.

1. 저장소 Settings → Pages → Source에서 GitHub Actions를 선택해요.
2. Settings → Secrets and variables → Actions → Variables에 `.env.example`의 Firebase 변수 네 개와 `VITE_BASE_PATH`를 입력해요.
3. 프로젝트 Pages라면 `VITE_BASE_PATH=/저장소이름/`, 사용자 Pages 또는 별도 도메인이라면 `/`로 지정해요.
4. Actions에서 Deploy GitHub Pages를 수동 실행해요. Firebase 설정 누락 시 배포 빌드를 차단해요.

관리자와 공유 문장 화면은 해시 경로를 사용하므로 GitHub Pages에서 직접 열거나 새로고침할 때 별도 서버 라우팅이 필요하지 않아요. 소셜 링크 미리보기는 공개 범위의 공통 서비스 소개를 사용하며, 문장 상세의 브라우저 제목은 해당 공개 문장으로 갱신해요.

## 검증

```powershell
npm test
npm run build
```

현재 단위·화면 테스트 33개가 통과했어요. 기존 17개에 Phase 2 검증 16개를 추가했어요. 랜덤 탐색, 순서 유지, 감정 변경 취소/적용, 스크롤 복원, 공유 링크 직접 접근, 클립보드 실패, 비공개 문장 차단, 언어 유지와 번역 표시, 페이지네이션, 반복 경계와 단일 문장, 관리자 영어 화면을 확인해요. 테스트는 로컬 DOM 환경이며 실제 브라우저 시각 검수는 별도로 필요해요. 배포 빌드도 통과했어요.

Firebase 규칙 테스트는 실제 운영 프로젝트가 아닌 로컬 에뮬레이터만 사용해요. Firestore 에뮬레이터를 `127.0.0.1:8085`, 프로젝트 `demo-feelings`로 시작한 후 실행해요.

```powershell
node tests/firestore.rules.test.mjs
```

에뮬레이터는 `firebase emulators:start --only firestore --project demo-feelings --config firebase.emulators.json`으로 실행할 수 있어요. 기존 Java 17용 에뮬레이터를 직접 실행할 경우 한국어 로케일의 오류를 피하려면 JVM 인자 `-Duser.language=en -Duser.country=US`를 사용해요. 최신 Firebase CLI/에뮬레이터는 해당 버전이 요구하는 Java를 설치해 주세요.

에뮬레이터 실행 중 `npm run test:integration`으로 저장소 통합 테스트 5개도 실행할 수 있어요. 실제 CSV 78개 저장, 공개 69개 조회, 반복·동시 중복 제출 방지, 수정 시 ID 유지, 삭제 시 연결 수 갱신, Big 3 사후 지정을 검증해요.

단위·화면 테스트 17개, 저장소 통합 테스트 5개, 권한 규칙 테스트 22개, 총 44개 검증이 통과했어요. 규칙 테스트는 비로그인·다른 계정·미검증 이메일·비Google 계정의 접근 거부, 관리자 쓰기, 공개 문장 필수 조건, 안전한 URL, 태그 삭제 제한을 확인해요. 실제 Firebase 프로젝트 로그인·규칙 배포·운영 데이터 저장은 설정이 없어 아직 검증하지 않았어요. Chrome 자동화 도구의 접근이 허용되지 않아 실제 브라우저의 시각적 검수도 남아 있어요.

## 디자인 출처

공통 디자인 원칙은 [`D:\.claude\references\design-common.md`](../.claude/references/design-common.md), 프로젝트 적용 기준은 [docs/design-project.md](docs/design-project.md)를 따릅니다. 실제 값은 `src/index.css`, `src/components/SiteHeader.css`를 기준으로 확인합니다. 본문은 최소 14px, 한국어 Pretendard, 행간 1.5 이상, 자간 -0.04em을 사용해요.
