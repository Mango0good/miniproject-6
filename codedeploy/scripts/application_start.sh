#!/bin/bash
set -e
systemctl enable bookapp
systemctl restart bookapp
systemctl enable nginx
systemctl restart nginx
