$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$dist = Join-Path $root 'dist'
$version = (Get-Content (Join-Path $root 'package.json') -Raw | ConvertFrom-Json).version
$stage = Join-Path $dist 'xenolex'
$archive = Join-Path $dist "Xenolex-v$version.zip"

if (Test-Path -LiteralPath $dist) { Remove-Item -LiteralPath $dist -Recurse -Force }
New-Item -ItemType Directory -Path $stage -Force | Out-Null
$include = @('index.html','style.css','app.js','server.js','manifest.json','icon.svg','sw.js','README.md','LICENSE','THIRD-PARTY-NOTICES.md','package.json','.env.example','bin','lib','scripts','tests')
foreach ($item in $include) {
  $source = Join-Path $root $item
  if (Test-Path -LiteralPath $source) { Copy-Item -LiteralPath $source -Destination $stage -Recurse -Force }
}
Compress-Archive -Path (Join-Path $stage '*') -DestinationPath $archive -CompressionLevel Optimal
Write-Output "Created $archive"
$checksum = Join-Path $dist "Xenolex-v$version.zip.sha256"
$sha = [System.Security.Cryptography.SHA256]::Create()
try {
  $hash = [System.BitConverter]::ToString($sha.ComputeHash([System.IO.File]::ReadAllBytes($archive))).Replace('-', '').ToLowerInvariant()
} finally {
  $sha.Dispose()
}
Set-Content -LiteralPath $checksum -Value "$hash  Xenolex-v$version.zip" -NoNewline
Write-Output "Created $checksum"
