foreach ($port in 8002, 5174) {
    Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue |
        Select-Object -ExpandProperty OwningProcess -Unique |
        ForEach-Object {
            Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue
            Write-Host "Stopped PID $_ on port $port" -ForegroundColor Yellow
        }
}
Write-Host "DynamicPortfolio stopped cleanly." -ForegroundColor Green
