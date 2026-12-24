$repo = 'D:\Website\KMB\Project-kencana-new'
Set-Location $repo
$tmp = Join-Path $env:TEMP 'kk_lock.pem'
Copy-Item '.\deploy_key' $tmp -Force
& icacls $tmp /inheritance:r /grant:r "$($env:USERNAME):(R)" | Out-Null
$s = @('-i', $tmp, '-p', '65002', '-c', 'aes256-gcm@openssh.com', '-o', 'StrictHostKeyChecking=no', '-o', 'UserKnownHostsFile=NUL', '-o', 'LogLevel=ERROR', '-o', 'ConnectTimeout=15')
$t = 'u1319885@46.17.173.77'
$cmd = 'L=$HOME/.kencana-deploy.lock; if mkdir "$L" 2>/dev/null; then echo GOT; elif [ -d "$L" ] && [ $(( $(date +%s) - $(stat -c %Y "$L" 2>/dev/null || echo 0) )) -gt 1800 ]; then rm -rf "$L"; mkdir "$L" 2>/dev/null && echo GOT_STALE || echo BUSY; else echo BUSY; fi'

$out = @()
& ssh @s $t 'rm -rf $HOME/.kencana-deploy.lock' | Out-Null
$out += '1) acquire pertama      : ' + ("$(& ssh @s $t $cmd)".Trim())
$out += '2) acquire kedua (BUSY?) : ' + ("$(& ssh @s $t $cmd)".Trim())
& ssh @s $t 'rm -rf $HOME/.kencana-deploy.lock; echo REL' | Out-Null
$out += '3) acquire setelah release: ' + ("$(& ssh @s $t $cmd)".Trim())
# uji lock basi: buat lock lalu set mtime 1 jam ke belakang
& ssh @s $t 'mkdir -p $HOME/.kencana-deploy.lock; touch -d "1 hour ago" $HOME/.kencana-deploy.lock' | Out-Null
$out += '4) acquire saat lock basi : ' + ("$(& ssh @s $t $cmd)".Trim())
& ssh @s $t 'rm -rf $HOME/.kencana-deploy.lock' | Out-Null
$out += '5) lock dibersihkan       : ' + ("$(& ssh @s $t 'ls -d $HOME/.kencana-deploy.lock 2>/dev/null || echo CLEAN')".Trim())

$out | Set-Content -LiteralPath (Join-Path $env:TEMP 'locktest.txt') -Encoding UTF8
& icacls $tmp /reset *> $null
Remove-Item -LiteralPath $tmp -Force -ErrorAction SilentlyContinue
