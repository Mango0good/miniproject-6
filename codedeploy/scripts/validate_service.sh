#!/bin/bash

echo "Intentional deployment failure for rollback test"
exit 1

# Spring Boot는 뜨는 데 시간이 걸리므로 최대 2분 동안 5초마다 확인
for i in $(seq 1 24); do
  if curl -sf http://127.0.0.1:8080/actuator/health >/dev/null; then
    curl -sf http://localhost/ >/dev/null && echo "배포 성공: 화면과 API 모두 응답" && exit 0
  fi
  echo "대기 중... ($i/24)"; sleep 5
done
echo "배포 실패: /actuator/health 응답 없음. 'journalctl -u bookapp -n 100' 으로 로그 확인"
exit 1
