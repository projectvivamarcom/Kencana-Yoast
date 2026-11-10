Add-Type -AssemblyName System.Drawing
[Windows.Globalization.Language,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null

$lang = New-Object Windows.Globalization.Language("en-US")
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($lang)

$files = Get-ChildItem "scratch/aksesoris_thumbs/*.png"

foreach ($f in $files) {
    $stream = [System.IO.File]::OpenRead($f.FullName).AsRandomAccessStream()
    $decoder = [Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream).GetAwaiter().GetResult()
    $softwareBitmap = $decoder.GetSoftwareBitmapAsync().GetAwaiter().GetResult()
    $ocrResult = $engine.RecognizeAsync($softwareBitmap).GetAwaiter().GetResult()
    
    $text = $ocrResult.Text.Trim()
    if ($text.Length -gt 0) {
        Write-Host "FOUND TEXT in $($f.Name): '$text'"
    } else {
        Write-Host "$($f.Name): CLEAN (0 text)"
    }
}
