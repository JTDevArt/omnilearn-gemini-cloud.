[CmdletBinding(DefaultParameterSetName='Google')]
param(
  [Parameter(Mandatory)]
  [ValidatePattern('^[a-z][a-z0-9-]{4,28}[a-z0-9]$')]
  [string]$StagingProject,

  [Parameter(Mandatory)]
  [ValidatePattern('^[a-z]+-[a-z0-9]+[0-9]$')]
  [string]$Region,

  [Parameter(Mandatory)]
  [ValidatePattern('^[a-f0-9]{40}$')]
  [string]$ExpectedCommit,

  [Parameter(Mandatory, ParameterSetName='Bootstrap')]
  [switch]$Bootstrap,

  [Parameter(Mandatory, ParameterSetName='Google')]
  [ValidatePattern('^[\w.-]+\.apps\.googleusercontent\.com$')]
  [string]$GoogleClientId,

  [ValidateRange(1, 2147483647)]
  [int]$GeminiSecretVersion = 1,

  [ValidateRange(1, 2147483647)]
  [int]$FirebaseKeyVersion = 1,

  [ValidateRange(1, 2147483647)]
  [int]$GoogleSecretVersion = 1
)

$ErrorActionPreference = 'Stop'
$service = 'omnilearn-staging'
Get-Command gcloud -ErrorAction Stop | Out-Null
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
  $head = git rev-parse HEAD
  if ($LASTEXITCODE -ne 0 -or $head -ne $ExpectedCommit) {
    throw 'Checkout HEAD harus sama dengan SHA PR #11 yang sudah ditinjau.'
  }
  $changes = git status --porcelain
  if ($LASTEXITCODE -ne 0 -or $changes) {
    throw 'Gunakan checkout yang bersih agar source Cloud Build cocok dengan SHA yang ditinjau.'
  }

  $variables = "FIREBASE_PROJECT_ID=$StagingProject,OMNILEARN_STAGING_REVISION=$ExpectedCommit,AI_DAILY_LIMIT_PER_IP=30,AI_DAILY_LIMIT_PER_SESSION=12"
  $secrets = "GEMINI_API_KEY=omnilearn-staging-gemini:${GeminiSecretVersion},FIREBASE_WEB_API_KEY=omnilearn-staging-firebase-web-key:${FirebaseKeyVersion}"
  if (-not $Bootstrap) {
    $serviceUrl = gcloud run services describe $service "--project=$StagingProject" "--region=$Region" '--format=value(status.url)'
    if ($LASTEXITCODE -ne 0 -or $serviceUrl -notmatch '^https://[a-z0-9-]+(?:\.[a-z0-9-]+)*\.run\.app$') {
      throw 'URL staging belum tersedia. Jalankan fase Bootstrap dahulu.'
    }
    $variables += ",GOOGLE_OAUTH_ORIGIN=$serviceUrl,GOOGLE_OAUTH_CLIENT_ID=$GoogleClientId"
    $secrets += ",GOOGLE_OAUTH_CLIENT_SECRET=omnilearn-staging-google-client-secret:${GoogleSecretVersion}"
  }

  gcloud run deploy $service "--project=$StagingProject" "--region=$Region" '--source=.' `
    '--iap' '--no-allow-unauthenticated' '--invoker-iam-check' '--min-instances=0' '--max-instances=1' '--memory=1Gi' `
    "--service-account=omnilearn-staging@$StagingProject.iam.gserviceaccount.com" `
    "--set-env-vars=$variables" "--set-secrets=$secrets"
  if ($LASTEXITCODE -ne 0) { throw 'Deployment staging gagal. Periksa output Cloud Run dan Cloud Build.' }

  gcloud run services describe $service "--project=$StagingProject" "--region=$Region" '--format=value(status.url)'
  if ($LASTEXITCODE -ne 0) { throw 'Revision dikirim, tetapi URL staging belum terverifikasi.' }
} finally {
  Pop-Location
}
