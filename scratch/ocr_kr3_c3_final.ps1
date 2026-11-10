. .\scratch\ocr.ps1
$p = "frontend/website/public/assets/roofing-walling/atap/kr3-showcase-card3-dayaalir.webp"
$res = & { Ocr-File-Lines (Resolve-Path $p).Path }
Write-Output "Result: $res"
