$ErrorActionPreference = 'Stop'

$python = Join-Path $PSScriptRoot '.venv\Scripts\python.exe'
$database = 'T:\BID_RPA_Team\Processer\26997-koncept-u-3000\process.sqlite3'
$backendUrl = 'http://127.0.0.1:8001'
$frontendUrl = 'http://localhost:5173'
$backendLog = Join-Path $PSScriptRoot '.venv\backend.stderr.log'

function Wait-ForEndpoint {
    param([string]$Uri)

    for ($attempt = 0; $attempt -lt 15; $attempt++) {
        try {
            Invoke-RestMethod -Uri $Uri -TimeoutSec 2 | Out-Null
            return
        }
        catch {
            $lastError = $_.Exception.Message
            Start-Sleep -Seconds 1
        }
    }

    throw "Could not reach $Uri. $lastError"
}

if (-not (Test-Path -LiteralPath $python -PathType Leaf)) {
    throw "The project virtual environment is missing: $python"
}

if (-not (Test-Path -LiteralPath $database -PathType Leaf)) {
    throw "The robot database is unavailable: $database"
}

$env:DATABASE_PATH = $database

try {
    Invoke-RestMethod -Uri "$backendUrl/api/health" -TimeoutSec 2 | Out-Null
}
catch {
    $uvicornArgs = @(
        '-m', 'uvicorn', 'main:app',
        '--app-dir', 'backend',
        '--host', '127.0.0.1',
        '--port', '8001'
    )

    Start-Process -FilePath $python -ArgumentList $uvicornArgs `
        -WorkingDirectory $PSScriptRoot -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $PSScriptRoot '.venv\backend.stdout.log') `
        -RedirectStandardError $backendLog
}

try {
    Wait-ForEndpoint "$backendUrl/api/creditors/pending"
}
catch {
    throw "$($_.Exception.Message) Backend log: $backendLog"
}

Push-Location $PSScriptRoot
try {
    docker compose up -d --build --no-deps frontend
    if ($LASTEXITCODE -ne 0) {
        throw 'Docker Compose could not build or start the frontend.'
    }

    try {
        Wait-ForEndpoint "$frontendUrl/api/creditors/pending"
    }
    catch {
        docker compose logs --tail 30 frontend
        throw
    }
}
finally {
    Pop-Location
}

Start-Process "$frontendUrl/"