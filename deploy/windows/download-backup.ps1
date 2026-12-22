# Downloads the newest site4site backup from the server to this computer (Documents\site4site-backups),
# named with its date. Uses your own SSH key (the one you log in to the server with).
#
#   Right-click → "Run with PowerShell", or in PowerShell:
#     powershell -ExecutionPolicy Bypass -File deploy\windows\download-backup.ps1

param(
  # The server's address. Pass it once (-Server 1.2.3.4) or set SITE4SITE_SERVER in your Windows environment.
  [string]$Server = $env:SITE4SITE_SERVER,
  [string]$Folder = (Join-Path ([Environment]::GetFolderPath("MyDocuments")) "site4site-backups")
)

$ErrorActionPreference = "Stop"
if (-not $Server) { $Server = Read-Host "Server address" }
New-Item -ItemType Directory -Force -Path $Folder | Out-Null

# The real name of the newest backup (latest.tar.gz points at it).
$name = (ssh "root@$Server" "basename `$(readlink -f /srv/site4site/backups/latest.tar.gz)").Trim()
if (-not $name) { throw "No backup found on the server." }
$target = Join-Path $Folder $name

if (Test-Path $target) {
  Write-Host "Already here: $target" -ForegroundColor Yellow
} else {
  Write-Host "Downloading $name ..."
  scp "root@${Server}:/srv/site4site/backups/$name" "$target"
  Write-Host "Saved: $target ($([math]::Round((Get-Item $target).Length / 1MB, 2)) MB)" -ForegroundColor Green
}

# Keep the 30 newest on this computer.
Get-ChildItem $Folder -Filter "site4site-*.tar.gz" | Sort-Object LastWriteTime -Descending | Select-Object -Skip 30 | Remove-Item
Write-Host "Backups on this computer: $Folder"
Read-Host "Press Enter to close"
