. .\scratch\ocr.ps1

$products = @('cakra', 'klasik', 'rocky', 'toratora')
foreach ($p in $products) {
    for ($i = 1; $i -le 3; $i++) {
        $path = "frontend/website/public/assets/roofing-walling/genteng/genteng-$p-showcase-card$i.webp"
        $lines = & { Ocr-File-Lines (Resolve-Path $path).Path }
        if ($lines) {
            Write-Output "WARNING text in $path : $lines"
        } else {
            Write-Output "Clean: $path"
        }
    }
}
