$root = $PSScriptRoot
Write-Host "Starting Backend (8002) & Frontend (5174) in THIS window..." -ForegroundColor Cyan

$be = Start-Process -FilePath "python" -ArgumentList "-m uvicorn backend.main:app --host 127.0.0.1 --port 8002 --reload --reload-exclude '*.env' --reload-exclude '*.json'" -WorkingDirectory $root -NoNewWindow -PassThru
$fe = Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run dev -- --port 5174 --strictPort" -WorkingDirectory "$root\frontend" -NoNewWindow -PassThru

try {
    Wait-Process -Id $be.Id, $fe.Id
} finally {
    Write-Host "`nStopping Backend & Frontend..." -ForegroundColor Yellow
    foreach ($port in 8002, 5174) {
        Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue |
            Select-Object -ExpandProperty OwningProcess -Unique |
            ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }
    }
    Write-Host "Stopped cleanly." -ForegroundColor Green
}
