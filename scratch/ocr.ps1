Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]

function Await($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(-1) | Out-Null
    $netTask.Result
}

[Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrEngine, Windows.Media.Ocr, ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType=WindowsRuntime] | Out-Null

function Ocr-File-Lines($path) {
    $file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($path)) ([Windows.Storage.StorageFile])
    $stream = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
    $decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
    $bitmap = Await ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
    $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
    $res = Await ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
    foreach ($line in $res.Lines) {
        Write-Output "$($line.Text) | Rect: $($line.Words[0].BoundingRect.X), $($line.Words[0].BoundingRect.Y)"
    }
}

$files = @(
    'C:\Users\KENCANA\.gemini\antigravity\brain\24b7c81a-897d-4057-a5cb-bc309d149bb8\comp_card1.png',
    'C:\Users\KENCANA\.gemini\antigravity\brain\24b7c81a-897d-4057-a5cb-bc309d149bb8\comp_card2.png',
    'C:\Users\KENCANA\.gemini\antigravity\brain\24b7c81a-897d-4057-a5cb-bc309d149bb8\comp_card3.png'
)

$target = 'C:\Users\KENCANA\.gemini\antigravity\brain\24b7c81a-897d-4057-a5cb-bc309d149bb8\figma_atap_landingpage.png'
Ocr-File-Lines $target


