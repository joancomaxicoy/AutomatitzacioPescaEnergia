# create_backend_in_current_folder.ps1
Write-Host "Creant estructura de backend a la carpeta ACTUAL..." -ForegroundColor Cyan
Write-Host "Ubicacio: $((Get-Location).Path)" -ForegroundColor Yellow
Write-Host ""

# 1. Crear estructura de carpetes a la carpeta actual
Write-Host "Creant carpetes..." -ForegroundColor Yellow
$folders = @(
    "src\config",
    "src\models",
    "src\services",
    "src\controllers",
    "src\routes",
    "src\mqtt",
    "src\automation",
    "src\middleware",
    "src\utils"
)

foreach ($folder in $folders) {
    New-Item -ItemType Directory -Path $folder -Force | Out-Null
    Write-Host "  Creat: $folder" -ForegroundColor Green
}

# 2. Crear fitxers buits
Write-Host ""
Write-Host "Creant fitxers buits..." -ForegroundColor Yellow

$files = @(
    "src\config\database.js",
    "src\config\mqtt.js",
    "src\config\env.js",
    "src\models\deviceModel.js",
    "src\models\deviceStateModel.js",
    "src\models\userModel.js",
    "src\models\energyModel.js",
    "src\services\deviceService.js",
    "src\services\energyService.js",
    "src\services\automationService.js",
    "src\controllers\deviceController.js",
    "src\controllers\userController.js",
    "src\controllers\energyController.js",
    "src\routes\deviceRoutes.js",
    "src\routes\userRoutes.js",
    "src\routes\energyRoutes.js",
    "src\mqtt\mqttClient.js",
    "src\mqtt\mqttHandler.js",
    "src\automation\surplusEngine.js",
    "src\automation\scheduler.js",
    "src\middleware\authMiddleware.js",
    "src\utils\logger.js",
    "src\utils\helpers.js",
    "src\app.js",
    "server.js"
)

foreach ($file in $files) {
    # Crear fitxer buit
    New-Item -ItemType File -Path $file -Force | Out-Null
    Write-Host "  Creat: $file" -ForegroundColor Green
}

# 3. Crear package.json
@"
{
  "name": "pescaenergia-backend",
  "version": "1.0.0",
  "description": "Backend PescaEnergia",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {},
  "devDependencies": {}
}
"@ | Out-File -FilePath "package.json" -Encoding UTF8

Write-Host "  Creat: package.json" -ForegroundColor Green

# 4. Crear .env
@"
# Server
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=
DB_PASSWORD=
DB_NAME=autpescaenergia

# MQTT
MQTT_BROKER=mqtt://localhost:1883
"@ | Out-File -FilePath ".env" -Encoding UTF8

Write-Host "  Creat: .env" -ForegroundColor Green

# 5. Crear README.md
@"
# Backend PescaEnergia

## Estructura
- src/config - Configuracio
- src/models - Models de dades
- src/services - Logica de negoci
- src/controllers - Controladors
- src/routes - Rutes API
- src/mqtt - Client MQTT
- src/automation - Automatitzacio
- src/middleware - Middlewares
- src/utils - Utilitats

## Com comencar
1. npm install
2. Configurar .env
3. npm run dev
"@ | Out-File -FilePath "README.md" -Encoding UTF8

Write-Host "  Creat: README.md" -ForegroundColor Green

Write-Host ""
Write-Host "ESTRUCTURA CREADA AMB EXIT A LA CARPETA ACTUAL!" -ForegroundColor Green
Write-Host ""
Write-Host "Resum:" -ForegroundColor Cyan
Write-Host "  Ubicacio: $((Get-Location).Path)"
Write-Host "  Subcarpetes: $($folders.Count)"
Write-Host "  Fitxers JS: $($files.Count)"
Write-Host "  Fitxers de configuracio: 3 (package.json, .env, README.md)"
Write-Host ""
Write-Host "Proper pas:" -ForegroundColor Yellow
Write-Host "  npm install"
Write-Host "  code ."
Write-Host ""
Write-Host "Ja pots comencar!" -ForegroundColor Green