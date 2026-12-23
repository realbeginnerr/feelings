# 칠은영쌤이필요해 운영·배포·검증

## 로컬 실행과 검증

- 권장 환경: Node.js 24 이상
- 실행: `npm ci`, `npm run dev -- --port 5174`
- 기본 검증: `npm test`, `npm run build`
- 통합 검증: `npm run test:integration`
- Firestore 규칙 검증: `npm run test:rules`

실제 명령과 의존성은 `package.json`을 기준으로 한다. 자동 테스트·빌드와 실제 브라우저, 모바일, Google 로그인, 운영 배포 검증은 서로 대체하지 않는다.

## Firebase와 권한

- 웹 앱 공개 설정은 `.env.local`로 제공하며 서비스 계정 키는 저장하지 않는다.
- Google 로그인을 사용하고, 배포 호스트와 로컬 호스트를 Firebase Authentication 허용 도메인에 등록한다.
- 실제 권한 원본은 `firestore.rules`다. 같은 Firebase 프로젝트에 다른 서비스가 있으면 규칙 파일 전체를 덮어쓰지 말고 필요한 경로만 병합한다.
- 운영 규칙 배포와 운영 데이터 등록은 별도 승인 후 명시한 Firebase 프로젝트에 실행한다.

## 배포

- 정적 사이트는 GitHub Pages를 대상으로 한다. `main`에 push하면 GitHub Actions가 테스트·빌드 후 자동 배포한다(2026-11-28 사용자 지시). Actions 화면에서 수동 실행도 가능하다.
- 배포 경로·환경 변수는 저장소의 GitHub Actions 설정과 `.env.example`을 기준으로 확인한다.
- 해시 기반 경로를 사용하므로 정적 호스팅에서 별도의 서버 라우팅을 전제하지 않는다.

## 데이터 운영

- CSV 원본에 비공개 문장이 포함될 수 있으므로 Git 추적과 공개 빌드 포함 여부를 확인한다.
- 문장·태그·중복 방지 키의 컬렉션 구조와 입력 검증은 `firestore.rules` 및 `src/`를 기준으로 확인한다.
