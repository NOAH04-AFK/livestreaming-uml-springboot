@echo off
setlocal
title Demo Consola UML - Java 17 + Spring Boot

if exist "%USERPROFILE%\.jdks\ms-17.0.18\bin\java.exe" (
    set "JAVA_EXE=%USERPROFILE%\.jdks\ms-17.0.18\bin\java.exe"
) else if exist "C:\Program Files\JetBrains\IntelliJ IDEA 2025.3.1.1\jbr\bin\java.exe" (
    set "JAVA_EXE=C:\Program Files\JetBrains\IntelliJ IDEA 2025.3.1.1\jbr\bin\java.exe"
) else (
    set "JAVA_EXE=java"
)

"%JAVA_EXE%" -cp "%~dp0target\classes" ec.edu.udla.livestreaming.DemoConsolaRunner
pause
