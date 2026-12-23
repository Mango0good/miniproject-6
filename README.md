# 작가의 산책 · AWS 배포 자동화

> `main` 브랜치에 push하면 빌드·승인·배포까지 이어지는 CI/CD 파이프라인과, 장애에 스스로 복구하는 AWS 인프라를 구축한 프로젝트입니다.

도서 관리 웹 앱(React + Spring Boot)을 배포 대상으로 사용했습니다.

## 핵심 성과

| 항목           | 결과                                   | 측정 조건                                                |
| -------------- | -------------------------------------- | -------------------------------------------------------- |
| 배포 시간      | 16분 17초 → **2분 52초** (약 82% 단축) | 동일 커밋, 서버 2대, 전후 각 1회, 승인 대기 제외         |
| 장애 자동 복구 | **5분 39초** 만에 2대 정상화           | 인스턴스 1대 강제 종료 (복구 중 255건 중 6건 실패, 2.4%) |
| 부하 테스트    | 455,281건 중 **실패 0건**              | k6, 가상 사용자 50명, 5분, 서버 2 → 3 → 2대              |
| 첫 방문 전송량 | 3.3MB → **0.85MB** (약 74% 감소)       | 이미지 최적화, Nginx gzip·캐시, 코드 분할                |

## 아키텍처

![아키텍처](docs/architecture.png)

## CI/CD 파이프라인

```mermaid
flowchart LR
    gh[GitHub main] --> src[Source]
    src --> build["Build<br/>CodeBuild"]
    build --> appr["Manual Approval<br/>SNS 메일"]
    appr --> deploy["Deploy<br/>CodeDeploy"]
    deploy --> asg["EC2 (ASG)"]
    src -. 실패 .-> eb[EventBridge]
    build -.-> eb
    appr -.-> eb
    deploy -.-> eb
    eb --> mail[SNS 실패 알림]
```

| 단계     | 내용                                                                 |
| -------- | -------------------------------------------------------------------- |
| Source   | GitHub `main` push 시 CodePipeline 자동 실행                         |
| Build    | CodeBuild (Java 17, Node 22), 테스트·lint·빌드 후 S3에 아티팩트 저장 |
| Approval | 승인 요청 메일에서 배포 대상 커밋 확인 후 승인·거부                  |
| Deploy   | CodeDeploy In-place, `OneAtATime` 순차 배포                          |
| 검증     | `ValidateService`에서 `/actuator/health` 확인                        |
| 롤백     | 배포 실패 시 직전 성공 버전으로 자동 재배포                          |

## 인프라 구성

| 영역         | 구성                                                              |
| ------------ | ----------------------------------------------------------------- |
| 네트워크     | VPC `10.0.4.0/24`, 퍼블릭 서브넷 2개, 프라이빗 서브넷 2개, IGW    |
| 컴퓨팅       | EC2 `t3.small`, 시작 템플릿, Auto Scaling Group (최소 2 / 최대 4) |
| 로드 밸런싱  | ALB, ELB 헬스체크, 고정 세션                                      |
| 데이터베이스 | RDS MySQL (퍼블릭 액세스 차단)                                    |
| 접근 제어    | 인터넷 → ALB(80) → EC2(80) → RDS(3306), 8080은 서버 내부 전용     |
| 권한         | EC2·CodeDeploy 전용 IAM 역할                                      |

## 운영

### 모니터링·알림

- CloudWatch 대시보드: 평균 CPU 사용률, 정상 서버 수
- CPU 알람: ASG 평균 50% 초과(5분) 시 SNS 메일 발송
- 파이프라인 실패 알림: EventBridge 입력 변환기로 읽기 쉬운 메일 전송

### 통합 로그

| 로그             | 저장 위치       |
| ---------------- | --------------- |
| VPC Flow Logs    | CloudWatch Logs |
| Nginx 접근·오류  | CloudWatch Logs |
| Spring Boot      | CloudWatch Logs |
| CodeDeploy Agent | CloudWatch Logs |
| OS 인증          | CloudWatch Logs |
| ALB 액세스 로그  | S3              |

시작 템플릿의 User Data로 수집 환경을 구성해, ASG가 새로 만든 서버의 로그도 자동 수집됩니다.

## 배포 시간 단축

서버당 배포 8분 7초 중 약 95%가 트래픽 차단·연결 대기와 서비스 확인 시간이었습니다. 배포 방식은 그대로 두고 대상 그룹 설정만 조정했습니다.

| 설정           | 변경 전 | 변경 후 |
| -------------- | ------- | ------- |
| 등록 취소 지연 | 300초   | 30초    |
| 상태 검사 간격 | 30초    | 10초    |
| 정상 임계값    | 5       | 2       |
| 비정상 임계값  | 2       | 3       |

## 트러블슈팅

| 문제                                                      | 원인                                                                     | 해결                                         |
| --------------------------------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------- |
| `ValidateService` 배포 실패                               | 서버 내부 `localhost` 검사가 IPv6로 연결돼 Nginx 기본 서버가 응답 (추정) | `127.0.0.1:8080/actuator/health`를 직접 검사 |
| 로그인 상태가 유지되지 않음                               | 세션이 각 EC2 메모리에 저장                                              | ALB 고정 세션 적용 (임시 해결)               |
| 새로고침마다 도서 목록이 다르고, 서버 교체 시 데이터 소실 | 서버별 H2 파일 DB                                                        | RDS MySQL로 전환                             |
| 표지 이미지 저장 시 500 오류                              | MySQL `TEXT` 컬럼의 약 64KB 제한                                         | `LONGTEXT`로 변경                            |

## 추가 과제: EKS 배포

기존 EC2 파이프라인과 분리된 환경에 같은 앱을 컨테이너로 배포했습니다.

- EKS 전용 VPC, 노드 2대(`t3.medium`)
- web(Nginx) Pod 2개, api(Spring Boot) Pod 1개, 이미지는 ECR에 저장
- VPC Peering으로 기존 RDS에 연결
- 파이프라인에는 연결하지 않음

## 한계와 개선 방향

- 로그인 세션이 서버별로 저장됨 → 세션 저장소 분리 필요
- 배포 검증이 Spring Boot만 확인함 → Nginx·화면 검사 추가
- ALB가 HTTP(80)만 사용 → HTTPS 적용
- CPU 알람은 상태를 강제로 바꿔 메일만 확인함 → 실제 부하 검증 필요

## 저장소 구조

```text
.
├── src/               # React 프론트엔드 (features/auth, features/books, shared)
├── public/            # 정적 파일 (로고, 파비콘)
├── backend/           # Spring Boot API (Gradle)
├── codedeploy/
│   ├── scripts/       # 배포 훅 (before_install ~ validate_service)
│   └── config/        # Nginx 설정, systemd 서비스, 환경변수 예시
├── docs/              # 검증 근거(evidence.md), 트러블슈팅, 화면 캡처
├── .github/workflows/ # PR용 CI (프론트·백엔드)
├── appspec.yml        # CodeDeploy 배포 정의
└── buildspec.yml      # CodeBuild 빌드 정의
```

검증 결과와 측정 근거는 [docs/evidence.md](docs/evidence.md), 문제 해결 과정은 [docs/troubleshooting.md](docs/troubleshooting.md)에 있습니다.

## 로컬 실행

필요 환경: Java 17, Node 22

```bash
# Backend (http://localhost:8080)
cd backend
cp .env.example .env      # PowerShell: Copy-Item .env.example .env
./gradlew bootRun         # Windows: .\gradlew.bat bootRun

# Frontend (http://localhost:5173) — 새 터미널, 저장소 루트에서
cp .env.example .env
npm install
npm run dev
```

- 백엔드 `.env`의 `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `API_KEY_SECRET`은 직접 채워야 합니다.
- 로컬은 H2 파일 DB(`backend/data/`)를 쓰며, 배포 환경은 RDS MySQL을 사용합니다.
- 프론트는 `/backend` 경로를 Vite 프록시로 `localhost:8080`에 전달합니다.
- 테스트·빌드: `cd backend && ./gradlew build`, `npm run lint && npm run build`

## 팀

| 이름          | 담당            |
| ------------- | --------------- |
| 오승현 (조장) | 배포 환경       |
| 이정준        | 배포 환경       |
| 손희지        | 파이프라인      |
| 정유정        | 애플리케이션    |
| 한서진        | 검증·운영, 발표 |
| 권유라        | 검증·운영       |
