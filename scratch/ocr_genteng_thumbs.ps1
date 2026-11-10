. .\scratch\ocr.ps1

foreach ($name in @('genteng-klasik', 'genteng-rocky', 'genteng-tora-tora')) {
    $p = "scratch/thumb_$name.png"
    $res = & { Ocr-File-Lines (Resolve-Path $p).Path }
    Write-Output "=== $name === : $res"
}
