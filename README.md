# 6차 미니프로젝트

## 팀 구성 (2반 4조)

| 이름   | 역할                  |
| ------ | --------------------- |
| 오승현 | 조장, 배포 환경       |
| 한서진 | 발표자, 검증/운영     |
| 권유라 | 서기, 검증/운영       |
| 손희지 | PPT 제작, 파이프라인  |
| 이정준 | PPT 제작, 배포 환경   |
| 정유정 | PPT 제작, 앱          |

<br>

## 배포 전 체크리스트

- [ ] **SPA fallback**: 새로고침해도 열리도록 모든 경로를 `index.html`로 연결 (Amplify rewrite 또는 CloudFront 오류 응답 설정)
- [ ] **쿠키/도메인**: 프론트와 백엔드가 같은 도메인으로 요청되게 프록시를 구성하거나, 백엔드 쿠키를 `SameSite=None; Secure`로 변경
- [ ] **환경변수**: 프론트 `VITE_API_BASE`, 백엔드 `app.cors.allowed-origins` 및 DB 접속 정보 설정
- [ ] **DB**: 배포 환경에 맞는 DB(RDS 등) 준비
- [ ] **Dockerfile**: Render 기준 주석과 `PORT`, 메모리 설정을 AWS에 맞게 수정
- [ ] **자동 배포(CD)**: 프론트는 Amplify 저장소 연결, 백엔드는 GitHub Actions로 ECR 푸시 후 ECS/App Runner 배포

<br>

## 실행 방법

### 프론트엔드 (로컬)

필요: Node.js 22

```bash
npm install
npm run dev
```

- 접속: http://localhost:5173
- `.env`의 `VITE_API_BASE`가 백엔드 주소(`http://localhost:8080`)와 같아야 합니다.
- 백엔드가 먼저 실행 중이어야 로그인과 도서 목록이 동작합니다.

### 백엔드 (IntelliJ)

필요: JDK 17

1. IntelliJ에서 `backend` 폴더를 프로젝트로 엽니다. (`build.gradle`을 Gradle 프로젝트로 불러오기)
2. `File > Project Structure > SDK`와 `Settings > Build Tools > Gradle > Gradle JVM`을 JDK 17로 설정합니다.
3. `backend/.env.example`을 복사해 `backend/.env`를 만들고, 필요하면 값을 수정합니다.
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`: 관리자 계정
   - `FRONTEND_ORIGIN`: 프론트 주소 (기본 `http://localhost:5173`)
4. `BookappApplication`을 열어 `main` 옆 ▶ 버튼으로 실행합니다.
   - 실행 구성의 **Working directory가 `backend` 폴더**여야 `.env`를 읽습니다. (저장소 루트로 열었다면 `Edit Configurations`에서 지정)
5. 접속 확인
   - API: http://localhost:8080
   - H2 콘솔: http://localhost:8080/h2-console (`H2_CONSOLE_ENABLED=true`일 때)

터미널에서는 `cd backend` 후 `./gradlew bootRun`(Windows: `.\gradlew.bat bootRun`)으로도 실행할 수 있습니다.
