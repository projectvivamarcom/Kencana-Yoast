. .\scratch\ocr.ps1
foreach ($y in @(245, 248, 250, 252, 255)) {
    $p = "scratch/kr3_c3_test_$y.png"
    $res = & { Ocr-File-Lines (Resolve-Path $p).Path }
    Write-Output "y=${y} : $res"
}
