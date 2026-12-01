# Windows: installs everything by itself, no admin rights. ASCII only.
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Set-Location $PSScriptRoot
$n = Join-Path $HOME '.multik\node'
if (Test-Path "$n\node.exe") { $env:Path = "$n;$env:Path" }
$major = 0
try { $major = [int]((& node -v).TrimStart('v').Split('.')[0]) } catch {}
if ($major -lt 18) {
  $b = 'https://nodejs.org/dist/latest-v22.x'
  $sums = (Invoke-WebRequest "$b/SHASUMS256.txt" -UseBasicParsing).Content
  if ($sums -is [byte[]]) { $sums = [Text.Encoding]::ASCII.GetString($sums) }
  $f = [regex]::Match($sums, 'node-v[0-9.]+-win-x64\.zip').Value
  $t = Join-Path $env:TEMP 'multik-node'
  $ProgressPreference = 'SilentlyContinue'
  Invoke-WebRequest "$b/$f" -OutFile "$t.zip" -UseBasicParsing
  Expand-Archive "$t.zip" $t -Force
  New-Item -ItemType Directory -Force $n | Out-Null
  Copy-Item (Join-Path $t ($f -replace '\.zip$','') | Join-Path -ChildPath '*') $n -Recurse -Force
  $env:Path = "$n;$env:Path"
}
$ErrorActionPreference = 'Continue'
npm.cmd install --no-audit --no-fund
node browser.mjs check
if ($LASTEXITCODE -ne 0) { npx.cmd playwright install chromium; node browser.mjs check }
exit $LASTEXITCODE
