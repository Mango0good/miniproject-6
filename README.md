# 6차 미니프로젝트

## 팀 구성 (2반 4조)

| 이름   | 역할                 |
| ------ | -------------------- |
| 오승현 | 조장, 배포 환경      |
| 한서진 | 발표자, 검증/운영    |
| 권유라 | 서기, 검증/운영      |
| 손희지 | PPT 제작, 파이프라인 |
| 이정준 | PPT 제작, 배포 환경  |
| 정유정 | PPT 제작, 앱         |

<br>

## 배포 전 체크리스트

CI/CD: GitHub → CodePipeline → CodeBuild → S3 → CodeDeploy → EC2 (ALB + Auto Scaling Group)

- [ ] **Nginx 설정**: 정적 파일(React)을 서빙하고, 새로고침해도 열리도록 모든 경로를 `index.html`로 연결(`try_files`), `/backend/*`는 Spring Boot(`:8080`)로 프록시
- [ ] **쿠키/도메인**: 프론트와 백엔드가 Nginx를 통해 같은 도메인으로 요청되므로 `VITE_API_BASE=/backend`로 빌드
- [ ] **환경변수**: 백엔드 `FRONTEND_ORIGIN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, DB 접속 정보 (HTTPS 적용 시 `SESSION_COOKIE_SECURE=true`)
- [ ] **ALB**: 세션 로그인을 위해 sticky session 설정, 헬스체크 경로 지정
- [ ] **빌드/배포 스크립트**: `buildspec.yml`(npm 빌드 + gradle 빌드), `appspec.yml`과 배포 스크립트(서비스 중지/시작)
- [ ] **1단계 (EC2 1대 + H2 파일 DB)**: 파이프라인과 배포가 동작하는지 먼저 확인. ASG 원하는 용량은 1
- [ ] **2단계 (RDS MySQL + EC2 2대)**: RDS 생성(Private 서브넷 2개) 후 EC2 #2 추가. EC2 2대가 같은 DB를 공유해야 하므로 RDS 전환 후에 늘림
  - [ ] `build.gradle`에 MySQL 드라이버(`mysql-connector-j`) 추가, `DB_URL`·`DB_USERNAME`·`DB_PASSWORD`를 RDS 기준으로 설정, 운영용 `ddl-auto`와 H2 콘솔 설정 확인
- [ ] **네트워크**: VPC `/24`를 `/26` 서브넷 4개로 분리 (Public 2개 `.0/26`, `.64/26` / Private 2개 `.128/26`, `.192/26`)
- [ ] **보안 그룹**: ALB → EC2 80 포트, EC2 → RDS 3306 포트만 허용

<br>

## 실행 방법

### 프론트엔드 (로컬)

필요: Node.js 22

```bash
npm install
npm run dev
```

- 접속: http://localhost:5173
- `.env`는 **선택 사항**입니다. 없어도 기본값 `VITE_API_BASE=/backend`로 동작하며, Vite 개발 서버가 백엔드(`http://localhost:8080`)로 전달합니다. 값을 바꿀 때만 `.env.example`을 복사해 `.env`를 만드세요.
- 백엔드가 먼저 실행 중이어야 로그인과 도서 목록이 동작합니다.

### 백엔드 (IntelliJ)

필요: JDK 17

1. IntelliJ에서 `backend` 폴더를 프로젝트로 엽니다. (`build.gradle`을 Gradle 프로젝트로 불러오기)
2. `File > Project Structure > SDK`와 `Settings > Build Tools > Gradle > Gradle JVM`을 JDK 17로 설정합니다.
3. (선택) `backend/.env.example`을 복사해 `backend/.env`를 만들고, 필요하면 값을 수정합니다. `.env`가 없어도 기본값(H2 파일 DB, CORS `http://localhost:5173`)으로 실행됩니다.
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`: 관리자 계정 (**없으면 관리자 계정이 생성되지 않아** 도서 수정 기능을 쓸 수 없습니다)
   - `FRONTEND_ORIGIN`: 프론트 주소 (기본 `http://localhost:5173`)
4. `BookappApplication`을 열어 `main` 옆 ▶ 버튼으로 실행합니다.
   - 실행 구성의 **Working directory가 `backend` 폴더**여야 `.env`를 읽습니다. (저장소 루트로 열었다면 `Edit Configurations`에서 지정)
5. 접속 확인
   - API: http://localhost:8080
   - H2 콘솔: http://localhost:8080/h2-console (`H2_CONSOLE_ENABLED=true`일 때)

터미널에서는 `cd backend` 후 `./gradlew bootRun`(Windows: `.\gradlew.bat bootRun`)으로도 실행할 수 있습니다.

테스트
