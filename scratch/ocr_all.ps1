. .\scratch\ocr.ps1
$products = @('ecotrim', 'econine', 'kr9', 'kr12', 'genteng-cakra', 'gelombang-bulat')
foreach ($p in $products) {
    Write-Output "=== $p ==="
    $path = "frontend/website/public/assets/img/detil-produk-$p.webp"
    if (Test-Path $path) {
        Ocr-File-Lines (Resolve-Path $path).Path
    }
}
