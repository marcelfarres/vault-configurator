# Sync this folder (the tool only, never the archive, never generated assets) into the public GitHub
# repository checkout next to the archive folder, commit and push. The Forgejo repo at the parent
# level keeps the full, private, self-contained copy.
param(
    [string]$Public = (Join-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) "vault-configurator-public"),
    [string]$Message = "Sync from the working copy"
)
$ErrorActionPreference = "Stop"
if (-not (Test-Path (Join-Path $Public ".git"))) {
    gh auth setup-git | Out-Null   # git pushes over https with the gh login
    git clone https://github.com/marcelfarres/vault-configurator.git $Public
    if ($LASTEXITCODE -ne 0) { throw "clone failed" }
}
# only files committed here go out, so scratch, logs and caches cannot; left out: the unfinished static experiment
$Tar = Join-Path ([IO.Path]::GetTempPath()) "vault-publish.tar"
git -C $PSScriptRoot archive -o $Tar HEAD . ":(exclude)static" ":(exclude)gen_static_data.py"
if ($LASTEXITCODE -ne 0) { throw "git archive failed" }
git -C $Public rm -rq --ignore-unmatch .
& "$env:SystemRoot\System32\tar.exe" -xf $Tar -C $Public
if ($LASTEXITCODE -ne 0) { throw "unpack failed" }
Remove-Item $Tar
Push-Location $Public
git add -A
git update-index --chmod=+x start.sh "Start VAULT (Mac).command" "Start VAULT (Linux).sh"  # Windows has no exec bit to copy
if (git status --porcelain) { git commit -q -m $Message; git push origin main } else { "nothing to publish" }
Pop-Location
