[System.Reflection.Assembly]::LoadWithPartialName('System.Runtime.WindowsRuntime') | Out-Null
[System.Reflection.Assembly]::LoadWithPartialName('System.Runtime.WindowsRuntime.UI.Xaml') | Out-Null
[Windows.Globalization.Language,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null
[Windows.Storage.StorageFile,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null

$lang = New-Object Windows.Globalization.Language("en-US")
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($lang)

$files = @(
    "showcase-kanalum-kokoh.png",
    "showcase-kanalum-az100.png",
    "showcase-kanalum-tahan-karat.png",
    "showcase-cnp-baja-lubang-trekstang.png",
    "showcase-cnp-baja-beban-berat.png",
    "showcase-cnp-baja-profil-c.png",
    "part-metal-stud-tahanapi.png",
    "part-metal-stud-ringan.png",
    "part-metal-stud-jalurkabel.png",
    "part-u-runner-tahanapi.png",
    "part-u-runner-ringan.png",
    "part-u-runner-dudukan.png"
)

$baseDir = "C:\Kencana-Yoast\frontend\website\public\assets\struktural"

foreach ($f in $files) {
    $fullPath = Join-Path $baseDir $f
    $fileStream = [System.IO.File]::OpenRead($fullPath)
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
        Write-Host "FOUND TEXT in $f : '$text'"
    } else {
        Write-Host "$f : CLEAN (0 text)"
    }
}
