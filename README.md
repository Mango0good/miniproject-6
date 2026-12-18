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
