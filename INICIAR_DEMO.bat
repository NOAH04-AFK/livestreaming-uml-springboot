@echo off
setlocal
title NextGen Live Streaming Cloud - Java 17 + Spring Boot Demo

:: Detectar JDK 17+ automaticamente (PATH, .jdks de IntelliJ o JBR)
where java >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    set "JAVA_EXE=java"
)
if exist "%USERPROFILE%\.jdks\ms-17.0.18\bin\java.exe" (
    set "JAVA_HOME=%USERPROFILE%\.jdks\ms-17.0.18"
    set "JAVA_EXE=%USERPROFILE%\.jdks\ms-17.0.18\bin\java.exe"
) else if exist "C:\Program Files\JetBrains\IntelliJ IDEA 2025.3.1.1\jbr\bin\java.exe" (
    set "JAVA_HOME=C:\Program Files\JetBrains\IntelliJ IDEA 2025.3.1.1\jbr"
    set "JAVA_EXE=C:\Program Files\JetBrains\IntelliJ IDEA 2025.3.1.1\jbr\bin\java.exe"
)

echo ===========================================================================
echo   INICIANDO PLATAFORMA LIVE STREAMING (JAVA 17 + SPRING BOOT 3.2)
echo   URL Demo Interactiva Web y App Movil: http://localhost:3000
echo ===========================================================================

if not exist "%~dp0target\nextgen-livestreaming-uml-1.0.0.jar" (
    echo Compilando paquete Spring Boot con Maven...
    call "C:\Program Files\JetBrains\IntelliJ IDEA 2025.3.1.1\plugins\maven\lib\maven3\bin\mvn.cmd" -f "%~dp0pom.xml" package -DskipTests
)

start "" "http://localhost:3000"
"%JAVA_EXE%" -jar "%~dp0target\nextgen-livestreaming-uml-1.0.0.jar"
pause
