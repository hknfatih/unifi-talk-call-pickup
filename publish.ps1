param([switch]$TestOnly,[switch]$Publish)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
function Check-Result {
    if ($LASTEXITCODE -ne 0) { throw "Command failed ($LASTEXITCODE). Publication stopped." }
}
foreach ($tool in 'git','node') {
    if (!(Get-Command $tool -ErrorAction SilentlyContinue)) {
        throw "$tool is missing. Install Git for Windows and Node.js LTS, then try again."
    }
}
node --test --test-reporter=spec
Check-Result
if ($TestOnly) { exit 0 }
$env:PATH = "$PSScriptRoot\.tools\bin;$env:PATH"
if (!(Get-Command gh.exe -ErrorAction SilentlyContinue)) {
    $release=Invoke-RestMethod https://api.github.com/repos/cli/cli/releases/latest
    $asset=$release.assets | Where-Object name -like '*_windows_amd64.zip'
    Invoke-WebRequest -UseBasicParsing $asset.browser_download_url -OutFile gh.zip
    if ("sha256:"+ (Get-FileHash gh.zip).Hash.ToLower() -ne $asset.digest) { throw "SHA256 mismatch" }
    Expand-Archive gh.zip .tools -Force
}
$env:GH_HOST='github.com'
gh.exe auth status --hostname github.com
if ($LASTEXITCODE -ne 0) {
    gh.exe auth login --hostname github.com --git-protocol https --web --skip-ssh-key
    Check-Result
}
$user=gh.exe api user --jq '.login'
Check-Result
$repo="$user/unifi-talk-call-pickup"
$url="https://github.com/$repo"
Write-Host "PUBLIC $url"
if (!(Test-Path .git)) { git init -b main; Check-Result }
$files = Get-Content publish-files.txt
foreach ($file in $files) {
    if (!(Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing $file" }
}
$extra=git ls-files | Where-Object { $_ -notin $files }
Check-Result
if ($extra) { throw "Unexpected tracked files: $extra" }
if (!$Publish -and (Read-Host 'Type YES to publish publicly') -cne 'YES') { exit 0 }
git add -- $files
Check-Result
git diff --cached --quiet
if ($LASTEXITCODE -eq 1) {
    git -c "user.name=$user" -c "user.email=$user@users.noreply.github.com" commit -m "Add independent call pickup lab and acceptance tests"
    Check-Result
} else { Check-Result }
$count=git rev-list --count HEAD
Check-Result
if ($count -ne '1') { throw 'Initial publication only. Review existing history manually.' }
$origin=git remote
Check-Result
if ('origin' -in $origin) {
    $remote=git remote get-url --push origin
    if ($remote -ne "$url.git") { throw "Unexpected origin: $remote" }
} else {
    gh.exe repo create $repo --public --description 'Independent FreeSWITCH call pickup lab and feature proposal for UniFi Talk'
    Check-Result
    git remote add origin "$url.git"
    Check-Result
}
$visibility=gh.exe repo view $repo --json visibility --jq '.visibility'
Check-Result
if ($visibility -ne 'PUBLIC') { throw 'Expected public repository' }
git -c credential.helper= -c 'credential.helper=!gh.exe auth git-credential' push -u origin HEAD:main
Check-Result
$sha=gh.exe api "repos/$repo/commits/main" --jq '.sha'
Check-Result
if ($sha -ne (git rev-parse HEAD)) { throw 'Remote verification failed' }
Write-Host "Publication verified at $url"
