#!/bin/bash
set -e
# 1) 백엔드 실행 계정 (없으면 만듦)
id bookapp >/dev/null 2>&1 || useradd --system --no-create-home --shell /sbin/nologin bookapp

# 2) 설정 파일 설치
cp /opt/bookapp/config/bookapp.service /etc/systemd/system/bookapp.service
cp /opt/bookapp/config/nginx-bookapp.conf /etc/nginx/conf.d/bookapp.conf
# nginx.conf 기본 서버가 default_server 를 쓰고 있으면 빼서 우리 설정이 80 포트를 받게 함
sed -i 's/listen\(\s\+\)80 default_server;/listen\180;/; s/listen\(\s\+\)\[::\]:80 default_server;/listen\1[::]:80;/' /etc/nginx/nginx.conf

# 3) 환경변수 파일이 아직 없으면 예시로 만들어 둠 (실제 값은 EC2에서 직접 수정)
mkdir -p /etc/bookapp
[ -f /etc/bookapp/bookapp.env ] || cp /opt/bookapp/config/bookapp.env.example /etc/bookapp/bookapp.env
chmod 600 /etc/bookapp/bookapp.env

# 4) 권한
mkdir -p /var/lib/bookapp
chown -R bookapp:bookapp /opt/bookapp/backend /var/lib/bookapp
chmod 750 /var/lib/bookapp
chmod -R a+rX /opt/bookapp/frontend

systemctl daemon-reload
nginx -t
