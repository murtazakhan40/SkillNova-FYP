# Registers a daily Windows Task Scheduler job to run encrypted SkillNova DB backups at 2:00 AM.
# No secrets are stored in this script: BACKUP_ENCRYPTION_KEY is read from .env at runtime.
# Run in PowerShell from the project root: .\scripts\setup-backup-task.ps1

$ErrorActionPreference = "Stop"
$ProjectDir = (Resolve-Path "$PSScriptRoot\..").Path
$TaskName = "SkillNova-Daily-Encrypted-Backup"

$Action = New-ScheduledTaskAction `
  -Execute "cmd.exe" `
  -Argument "/c npm run db:backup" `
  -WorkingDirectory $ProjectDir

$Trigger = New-ScheduledTaskTrigger -Daily -At 2:00AM
$Settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries

Register-ScheduledTask `
  -TaskName $TaskName `
  -Action $Action `
  -Trigger $Trigger `
  -Settings $Settings `
  -Description "Runs daily AES-256-GCM encrypted PostgreSQL backups for SkillNova Academy." `
  -Force | Out-Null

Write-Host "Scheduled task '$TaskName' registered to run daily at 2:00 AM." -ForegroundColor Green
Write-Host "Make sure BACKUP_ENCRYPTION_KEY is set in your .env file (never commit .env to Git)." -ForegroundColor Yellow
