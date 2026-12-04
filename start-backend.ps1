# Script khoi dong nhanh cac Microservices (Backend)
# Cach dung: .\start-backend.ps1

$services = @(
    @{ Name = "menu-service (8081)"; Path = "backend\menu-service" },
    @{ Name = "order-service (8082)"; Path = "backend\order-service" },
    @{ Name = "kitchen-service (8083)"; Path = "backend\kitchen-service" },
    @{ Name = "employee-service (8084)"; Path = "backend\employee-service" },
    @{ Name = "delivery-service (8085)"; Path = "backend\delivery-service" },
    @{ Name = "branch-service (8086)"; Path = "backend\branch-service" }
)

foreach ($svc in $services) {
    $fullPath = Join-Path $PSScriptRoot $svc.Path
    Write-Host "Dang khoi dong $($svc.Name)..." -ForegroundColor Cyan
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$fullPath'; mvn spring-boot:run"
}

Write-Host "Da mo cua so khoi dong 6 Microservices! Doi khoang 10 giay roi F5 trinh duyet." -ForegroundColor Green
