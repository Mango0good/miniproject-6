#!/bin/bash
# 기존 백엔드 중지 (첫 배포 때는 서비스가 없어도 실패하지 않게 || true)
systemctl stop bookapp || true
