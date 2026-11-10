. .\scratch\ocr.ps1
$path = "frontend/website/public/assets/roofing-walling/atap/detil-produk-ecoclip.webp"
if (Test-Path $path) {
    Ocr-File-Lines (Resolve-Path $path).Path
}
