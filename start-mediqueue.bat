@echo off
title MediQueue - Clinic Appointment & Queue Management Server
cd /d "%~dp0"
if not exist out mkdir out
echo Compiling MediQueue Java OOP Backend...
"C:\Program Files\Java\jdk-20\bin\javac.exe" -encoding UTF-8 -d out src\com\mediqueue\model\*.java src\com\mediqueue\util\*.java src\com\mediqueue\service\*.java src\com\mediqueue\server\*.java
if errorlevel 1 (
  echo Compilation failed!
  pause
  exit /b 1
)
echo Starting MediQueue Server on http://localhost:8080 ...
start "" "http://localhost:8080"
"C:\Program Files\Java\jdk-20\bin\java.exe" -cp out com.mediqueue.server.MediQueueServer
