# ============================================================================
# Converte VÁRIOS WAV em MP3 de uma vez, com o codificador MP3 do próprio Windows
# (Media Foundation, via Windows.Media.Transcoding). Não precisa instalar nada.
# Chamado por ferramentas/sons/sons.py (não precisa rodar à mão):
#   powershell -NoProfile -ExecutionPolicy Bypass -File ferramentas/sons/converter_lote.ps1 lista.txt
# Cada linha da lista:  entrada.wav|saida.mp3|kbps|canais
# A taxa sai igual à do WAV (os candidatos são todos 44 100 Hz).
# ============================================================================
param([string]$Lista)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$asTaskAcao = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1' })[0]
function Esperar($op, [Type]$tipo) { $t = $asTask.MakeGenericMethod($tipo).Invoke($null, @($op)); $t.Wait(-1) | Out-Null; $t.Result }
[Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime] | Out-Null
[Windows.Media.Transcoding.MediaTranscoder, Windows.Media.Transcoding, ContentType = WindowsRuntime] | Out-Null
[Windows.Media.MediaProperties.MediaEncodingProfile, Windows.Media.MediaProperties, ContentType = WindowsRuntime] | Out-Null
$tr = New-Object Windows.Media.Transcoding.MediaTranscoder
$ok = 0; $falhas = 0
foreach ($linha in [IO.File]::ReadAllLines($Lista, [Text.Encoding]::UTF8)) {
  if (-not $linha.Trim()) { continue }
  $p = $linha.Split('|')
  try {
    $src = Esperar ([Windows.Storage.StorageFile]::GetFileFromPathAsync($p[0])) ([Windows.Storage.StorageFile])
    $pasta = Esperar ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync([IO.Path]::GetDirectoryName($p[1]))) ([Windows.Storage.StorageFolder])
    $dst = Esperar ($pasta.CreateFileAsync([IO.Path]::GetFileName($p[1]), [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
    $perfil = [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateMp3([Windows.Media.MediaProperties.AudioEncodingQuality]::Medium)
    $perfil.Audio.SampleRate = 44100
    $perfil.Audio.ChannelCount = [uint32]$p[3]
    $perfil.Audio.Bitrate = [uint32]$p[2] * 1000
    $prep = Esperar ($tr.PrepareFileTranscodeAsync($src, $dst, $perfil)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
    if (-not $prep.CanTranscode) { Write-Output "FALHA $($p[0]) : $($prep.FailureReason)"; $falhas++; continue }
    $t = $asTaskAcao.MakeGenericMethod([double]).Invoke($null, @($prep.TranscodeAsync())); $t.Wait(-1) | Out-Null
    $ok++
  } catch { Write-Output "FALHA $($p[0]) : $($_.Exception.Message)"; $falhas++ }
}
Write-Output "convertidos $ok, falhas $falhas"
