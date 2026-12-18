#!/bin/bash
set -e
# 이전 버전 화면/jar 지우기 (DB 파일 /var/lib/bookapp 는 그대로 둠)
rm -rf /opt/bookapp/frontend /opt/bookapp/backend /opt/bookapp/config
mkdir -p /var/lib/bookapp
