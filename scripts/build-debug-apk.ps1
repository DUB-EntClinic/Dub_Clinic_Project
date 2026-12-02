$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
Push-Location $projectRoot
try {
    if (-not $env:JAVA_HOME -or -not (Test-Path "$env:JAVA_HOME/bin/java.exe")) {
        $studioJava = 'C:\Program Files\Android\Android Studio\jbr'
        if (Test-Path "$studioJava/bin/java.exe") { $env:JAVA_HOME = $studioJava }
    }
    if (-not $env:ANDROID_HOME) { $env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk" }
    $localTrust = Join-Path $projectRoot '.build-tools/cacerts'
    if (Test-Path $localTrust) { $env:JAVA_TOOL_OPTIONS = "-Djavax.net.ssl.trustStore=$localTrust" }
    & npm.cmd run sync:android
    if ($LASTEXITCODE -ne 0) { throw 'Capacitor sync failed.' }
    Push-Location android
    try {
        & .\gradlew.bat assembleDebug --console=plain
        if ($LASTEXITCODE -ne 0) { throw 'Android build failed.' }
    } finally { Pop-Location }
    New-Item -ItemType Directory -Force artifacts | Out-Null
    Copy-Item android/app/build/outputs/apk/debug/app-debug.apk artifacts/ENT-Clinic-debug.apk
    Write-Host "APK: $projectRoot\artifacts\ENT-Clinic-debug.apk"
} finally { Pop-Location }
