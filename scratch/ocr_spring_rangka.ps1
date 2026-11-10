Add-Type -AssemblyName System.Drawing
[Windows.Globalization.Language,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null

$lang = New-Object Windows.Globalization.Language("en-US")
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($lang)

$files = Get-ChildItem "scratch/standard_spring_rangka/*.png"

foreach ($f in $files) {
    $fileStream = [System.IO.File]::OpenRead($f.FullName)
    $memStream = New-Object System.IO.MemoryStream
    $fileStream.CopyTo($memStream)
    $fileStream.Close()
    $memStream.Position = 0
    $randomAccessStream = [System.IO.WindowsRuntimeStreamExtensions]::AsRandomAccessStream($memStream)
    
    $decoder = [Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($randomAccessStream).GetAwaiter().GetResult()
    $softwareBitmap = $decoder.GetSoftwareBitmapAsync().GetAwaiter().GetResult()
    $ocrResult = $engine.RecognizeAsync($softwareBitmap).GetAwaiter().GetResult()
    
    $text = $ocrResult.Text.Trim()
    if ($text.Length -gt 0) {
        Write-Host "FOUND TEXT in $($f.Name): '$text'"
    } else {
        Write-Host "$($f.Name): CLEAN (0 text)"
    }
}
