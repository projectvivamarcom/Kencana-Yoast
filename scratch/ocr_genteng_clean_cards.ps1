. .\scratch\ocr.ps1

$products = @('cakra', 'klasik', 'rocky', 'toratora')
foreach ($p in $products) {
    foreach ($k in @('tampungan', 'sambungan', 'dayaalir')) {
        $path = "frontend/website/public/assets/roofing-walling/genteng/genteng-$p-card-$k-clean.png"
        $res = & { Ocr-File-Lines (Resolve-Path $path).Path }
        Write-Output "$p $k : $res"
    }
}
