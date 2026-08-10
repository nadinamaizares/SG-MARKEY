# Script para subir el prototipo a GitHub utilizando la API REST de GitHub (sin requerir git instalado)
$owner = "nadinamaizares"
$repo = "SG-MARKEY"
$branch = "main" # Puedes cambiarlo a "master" si tu repositorio usa esa rama por defecto
$files = @("index.html", "styles.css", "app.js", "package.json")

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "Subiendo Prototipo de Markey a: https://github.com/$owner/$repo" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# Solicitar Token de Acceso Personal (PAT) de GitHub
$tokenInput = Read-Host "Ingrese su GitHub Personal Access Token (PAT)"
if ([string]::IsNullOrWhiteSpace($tokenInput)) {
    Write-Error "El token no puede estar vacío."
    exit
}

$headers = @{
    "Authorization" = "token $tokenInput"
    "Accept"        = "application/vnd.github.v3+json"
}

# Verificar si el repositorio existe o si el token es válido
try {
    $repoInfo = Invoke-RestMethod -Uri "https://api.github.com/repos/$owner/$repo" -Method Get -Headers $headers
    Write-Host "Conexión exitosa con el repositorio: $($repoInfo.full_name)" -ForegroundColor Green
} catch {
    Write-Host "Error de conexión. Verifique el token y que el repositorio exista públicamente o sea accesible." -ForegroundColor Red
    Write-Host "Detalle del error: $_" -ForegroundColor Red
    exit
}

# Subir cada uno de los archivos
foreach ($file in $files) {
    $filePath = Join-Path $PSScriptRoot $file
    if (Test-Path $filePath) {
        Write-Host "Procesando $file..." -ForegroundColor Yellow
        $content = [System.IO.File]::ReadAllBytes($filePath)
        $base64Content = [Convert]::ToBase64String($content)
        
        # Consultar si el archivo ya existe para obtener su SHA
        $url = "https://api.github.com/repos/$owner/$repo/contents/$file`?ref=$branch"
        $sha = $null
        try {
            $exist = Invoke-RestMethod -Uri $url -Method Get -Headers $headers -ErrorAction SilentlyContinue
            $sha = $exist.sha
            Write-Host " - El archivo ya existe en GitHub (SHA: $sha). Se procederá a actualizarlo." -ForegroundColor DarkYellow
        } catch {
            Write-Host " - El archivo es nuevo en el repositorio." -ForegroundColor Gray
        }
        
        # Preparar cuerpo del request
        $bodyHash = @{
            message = "Update $file - Prototipo Ficha Única Markey"
            content = $base64Content
            branch  = $branch
        }
        if ($sha) {
            $bodyHash.sha = $sha
        }
        
        $body = $bodyHash | ConvertTo-Json -Depth 10
        
        # Ejecutar PUT request
        try {
            $response = Invoke-RestMethod -Uri "https://api.github.com/repos/$owner/$repo/contents/$file" -Method Put -Headers $headers -Body $body -ContentType "application/json"
            Write-Host "¡Subido exitosamente: $file!" -ForegroundColor Green
        } catch {
            Write-Host "Error al subir $file : $_" -ForegroundColor Red
        }
    } else {
        Write-Host "Archivo no encontrado localmente: $file" -ForegroundColor Red
    }
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "Proceso de subida finalizado." -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
