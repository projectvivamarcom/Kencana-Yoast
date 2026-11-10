. .\scratch\ocr.ps1

$files = @(
    'frontend/website/public/assets/img/detil-produk-genteng-cakra.webp',
    'frontend/website/public/assets/img/detil-produk-genteng-klasik.webp',
    'frontend/website/public/assets/img/detil-produk-genteng-tora-tora.webp',
    'frontend/website/public/assets/roofing-walling/genteng/raw-rocky.png',
    'frontend/website/public/assets/roofing-walling/genteng/raw-klasik.png',
    'frontend/website/public/assets/roofing-walling/genteng/raw-toratora.png',
    'frontend/website/public/assets/roofing-walling/genteng/raw-cakra.png'
)

foreach ($f in $files) {
    Write-Output "=== $f ==="
    if (Test-Path $f) {
        Ocr-File-Lines (Resolve-Path $f).Path
    }
}
