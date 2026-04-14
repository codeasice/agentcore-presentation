# Common utilities for all infra scripts
# Dot-source this from any setup/teardown script:
#   . "$PSScriptRoot\..\common.ps1"

$ErrorActionPreference = "Stop"

# --- Configuration ---
if (-not $env:AWS_REGION)    { $env:AWS_REGION = "us-east-1" }
if (-not $env:PROJECT_PREFIX) { $env:PROJECT_PREFIX = "agentcore-demo" }

# --- PATH fixups (Windows) ---
# GnuWin32 zip is required by agentcore deploy but not added to PATH by winget
$gnuWin32Bin = "C:\Program Files (x86)\GnuWin32\bin"
if ((Test-Path $gnuWin32Bin) -and ($env:PATH -notlike "*$gnuWin32Bin*")) {
    $env:PATH += ";$gnuWin32Bin"
}

# --- Logging ---
function Info($msg)  { Write-Host "[INFO]  $msg" -ForegroundColor Cyan }
function Ok($msg)    { Write-Host "[OK]    $msg" -ForegroundColor Green }
function Warn($msg)  { Write-Host "[WARN]  $msg" -ForegroundColor Yellow }
function Err($msg)   { Write-Host "[ERROR] $msg" -ForegroundColor Red }

# --- Command runner (echoes before executing) ---
function Run-Cmd {
    # Usage: Run-Cmd "description" command arg1 arg2 ...
    param(
        [Parameter(Position=0)] [string]$Description,
        [Parameter(Position=1, ValueFromRemainingArguments)] [string[]]$Command
    )
    $cmdString = $Command -join ' '
    Write-Host "[RUN]   $cmdString" -ForegroundColor DarkGray
    & $Command[0] $Command[1..($Command.Length-1)]
    if ($LASTEXITCODE -ne 0) {
        Err "$Description failed (exit code $LASTEXITCODE)"
        throw "$Description failed"
    }
}

# --- State file helpers ---
function Get-StateFile($dir) { Join-Path $dir ".state" }

function Save-State($dir, $key, $value) {
    "$key=$value" | Out-File -Append -FilePath (Get-StateFile $dir) -Encoding utf8
    Info "Saved $key=$value"
}

function Load-State($dir) {
    $file = Get-StateFile $dir
    if (-not (Test-Path $file)) {
        Err "No .state file found in $dir - nothing to tear down."
        throw "No state file"
    }
    $state = @{}
    Get-Content $file | ForEach-Object {
        if ($_ -match '^([^=]+)=(.*)$') {
            $state[$Matches[1]] = $Matches[2]
            # Also set as variable in caller's scope
            Set-Variable -Name $Matches[1] -Value $Matches[2] -Scope 1
        }
    }
    return $state
}

function Clear-StateFile($dir) {
    Remove-Item -Force -ErrorAction SilentlyContinue (Get-StateFile $dir)
    Ok "Cleared state file"
}

# --- Virtual environment ---
$script:INFRA_ROOT = Split-Path -Parent $PSCommandPath
# Handle being dot-sourced from a subfolder
if (-not $script:INFRA_ROOT -or (Split-Path -Leaf $script:INFRA_ROOT) -ne "infra") {
    $script:INFRA_ROOT = Split-Path -Parent $PSScriptRoot
    if ((Split-Path -Leaf $script:INFRA_ROOT) -ne "infra") {
        $script:INFRA_ROOT = $PSScriptRoot  # fallback
    }
}
$script:VENV_DIR = Join-Path $script:INFRA_ROOT ".venv"

function Ensure-Venv {
    if (-not (Test-Path $script:VENV_DIR)) {
        Info "Creating shared venv at $script:VENV_DIR..."
        python -m venv $script:VENV_DIR
        Ok "Created venv"
    }
    # Activate
    $activateScript = Join-Path $script:VENV_DIR "Scripts\Activate.ps1"
    if (-not (Test-Path $activateScript)) {
        $activateScript = Join-Path $script:VENV_DIR "bin/Activate.ps1"
    }
    . $activateScript
    Info "Using venv: $(Get-Command python | Select-Object -ExpandProperty Source)"
}

# --- AWS helpers ---
function Get-AccountId {
    aws sts get-caller-identity --query Account --output text
}

function Check-AwsAuth {
    Info "Checking AWS credentials..."
    $null = aws sts get-caller-identity 2>&1
    if ($LASTEXITCODE -ne 0) {
        Err "AWS credentials not configured. Run 'aws configure' or set AWS_PROFILE."
        exit 1
    }
    $accountId = Get-AccountId
    Ok "Authenticated as account $accountId in region $env:AWS_REGION"
}

# --- Safety ---
function Confirm-Teardown($component) {
    if ($env:FORCE_TEARDOWN -eq "true") { return }
    Write-Host ""
    Warn "This will DELETE all $component resources created by setup.ps1"
    $reply = Read-Host "Continue? [y/N]"
    if ($reply -ne "y" -and $reply -ne "Y") {
        Info "Aborted."
        exit 0
    }
}
