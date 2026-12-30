# Local setup for Windows. Run from the project folder:
#   powershell -ExecutionPolicy Bypass -File .\setup-local.ps1
# Safe to run again: an existing backend\.env is kept.
param(
    [string]$DbName = "climatrol",
    [string]$DbUser = "root",
    [string]$DbPassword = ""
)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"

function Stop-Setup($message) { Write-Host "`nRuk gaya: $message" -ForegroundColor Red; exit 1 }
function Step($message) { Write-Host "`n==> $message" -ForegroundColor Cyan }
function Check($what) { if ($LASTEXITCODE -ne 0) { Stop-Setup "$what fail hua. Upar ka error dekho." } }

Step "Tools check"
foreach ($tool in "php", "composer", "node", "npm") {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
        Stop-Setup "$tool nahi mila. Install karke PATH mein add karo, phir naya terminal kholo."
    }
}
php -r "exit(version_compare(PHP_VERSION, '8.4.1', '>=') ? 0 : 1);"
if ($LASTEXITCODE -ne 0) {
    Stop-Setup "PHP 8.4.1 ya usse naya chahiye (abhi $(php -r 'echo PHP_VERSION;')). Laravel Herd se naya PHP mil jaata hai."
}
$missing = php -r "echo implode(' ', array_filter(['pdo_mysql','mbstring','openssl','fileinfo','curl','zip'], fn(`$e) => !extension_loaded(`$e)));"
if ($missing) { Stop-Setup "php.ini mein ye extensions on karo: $missing" }
if ($DbName -notmatch '^\w+$') { Stop-Setup "Database naam mein sirf letters, numbers aur _ rakho." }

Step "Database '$DbName'"
$mysql = (Get-Command mysql -ErrorAction SilentlyContinue).Source
if (-not $mysql -and (Test-Path "C:\xampp\mysql\bin\mysql.exe")) { $mysql = "C:\xampp\mysql\bin\mysql.exe" }
if ($mysql) {
    $mysqlArgs = @("-h", "127.0.0.1", "-u", $DbUser)
    if ($DbPassword) { $mysqlArgs += "--password=$DbPassword" }
    & $mysql @mysqlArgs -e "CREATE DATABASE IF NOT EXISTS $DbName CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
    Check "Database banana (MySQL start hai? XAMPP mein MySQL Start karo)"
} else {
    Write-Host "mysql command nahi mila. phpMyAdmin mein '$DbName' database bana lo, phir Enter dabao." -ForegroundColor Yellow
    Read-Host | Out-Null
}

Step "Backend packages"
Set-Location $backend
composer install
Check "composer install"

$envFile = Join-Path $backend ".env"
if (-not (Test-Path $envFile)) {
    $text = [IO.File]::ReadAllText((Join-Path $backend ".env.example"))
    $text = $text -replace '(?m)^DB_DATABASE=.*$', "DB_DATABASE=$DbName"
    $text = $text -replace '(?m)^DB_USERNAME=.*$', "DB_USERNAME=$DbUser"
    $text = $text -replace '(?m)^DB_PASSWORD=.*$', ('DB_PASSWORD="' + $DbPassword.Replace('$', '$$') + '"')
    [IO.File]::WriteAllText($envFile, $text)
}
if ((Get-Content $envFile) -match '^APP_KEY=$') {
    php artisan key:generate
    Check "key:generate"
}

Step "Tables aur content"
php artisan migrate --seed --force
Check "migrate"

$email = Read-Host "Admin email (skip karne ke liye Enter)"
if ($email) {
    Write-Host "Password: kam se kam 12 characters, capital + small letter, number aur symbol."
    php artisan cms:user $email --role=admin
    Check "Admin user"
}

Step "Frontend packages"
Set-Location $frontend
npm ci
Check "npm ci"

Step "Server start (band karne ke liye Ctrl+C)"
Set-Location $backend
Write-Host "Website: http://127.0.0.1:8000"
Write-Host "Admin:   http://127.0.0.1:8000/#/admin/login"
Write-Host "Design edit karte waqt doosre terminal mein: cd frontend; npm run dev"
php artisan serve --host=127.0.0.1 --port=8000
