. .\scratch\ocr.ps1
$products = @('ecotrim', 'econine', 'kr9', 'kr12', 'upvc', 'ecoclip')
foreach ($p in $products) {
    for ($i = 1; $i -le 3; $i++) {
        $path = "frontend/website/public/assets/roofing-walling/atap/$p-showcase-card$i.webp"
        $lines = & { Ocr-File-Lines (Resolve-Path $path).Path }
        if ($lines) {
            Write-Output "WARNING: OCR detected text in $path : $lines"
        } else {
            Write-Output "Clean: $path"
        }
    }
}
