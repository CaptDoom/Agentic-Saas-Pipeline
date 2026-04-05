# Require administrator to ensure docker checks run successfully
Write-Host "Starting FitnessSalesAgent Distributed Platform V1.0..." -ForegroundColor Green

# 1. Startup Docker Services
Write-Host "1/4 Initializing Docker Infrastructure..." -ForegroundColor Cyan
$dockerRunning = Get-Service -Name com.docker.service -ErrorAction SilentlyContinue 

if ($null -eq $dockerRunning -or $dockerRunning.Status -ne "Running") {
    Write-Host "Warning: Docker appears to be offline. Make sure Docker Desktop is open." -ForegroundColor Yellow
    Write-Host "Attempting docker-compose anyway (It may fail)..." -ForegroundColor Yellow
}

cd c:\Users\Asus\Desktop\agenticT\SaasAE
docker-compose up -d

# 2. Start Next.js Frontend
Write-Host "2/4 Launching NextJS App Router Dashboard..." -ForegroundColor Cyan
Start-Process "powershell.exe" -ArgumentList "-NoExit", "-Command", "cd c:\Users\Asus\Desktop\agenticT\SaasAE\dashboard; npm run dev"

# 3. Start Python Worker Nodes (Celery & Consumer)
Write-Host "3/4 Launching Python Async Pipeline Engines..." -ForegroundColor Cyan
Start-Process "powershell.exe" -ArgumentList "-NoExit", "-Command", "cd c:\Users\Asus\Desktop\agenticT\SaasAE\backend; python -m workers.kafka_consumer"
Start-Process "powershell.exe" -ArgumentList "-NoExit", "-Command", "cd c:\Users\Asus\Desktop\agenticT\SaasAE\backend; celery -A celery_config worker -l info"

# 4. Start Python Microservice FastAPI Endpoint
Write-Host "4/4 Launching Master FastAPI Backend (WebSockets & APIs)..." -ForegroundColor Cyan
Start-Process "powershell.exe" -ArgumentList "-NoExit", "-Command", "cd c:\Users\Asus\Desktop\agenticT\SaasAE\backend; uvicorn main:app --host 0.0.0.0 --port 8000"

Write-Host "All microservices launched into separate concurrent terminal windows!" -ForegroundColor Green
Write-Host "Explore Dashboard at http://localhost:3000" -ForegroundColor White
