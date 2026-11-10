. .\scratch\ocr.ps1
for ($i = 0; $i -lt 4; $i++) {
    $p = "scratch/rocky_slice_$i.png"
    $res = & { Ocr-File-Lines (Resolve-Path $p).Path }
    Write-Output "Slice $i : $res"
}
