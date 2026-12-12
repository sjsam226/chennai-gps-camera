@echo off
REM HTTPS Vite for phone-browser GPS/camera (Windows).
REM Accept the self-signed cert warning once on the phone, then Allow location.
cd /d "%~dp0app"
if not exist ".certs\localhost-cert.pem" (
  call npm run gen:cert
)
call npm run dev:ssl %*
