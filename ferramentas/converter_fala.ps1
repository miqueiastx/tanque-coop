# ============================================================================
# Converte UMA fala WAV em AAC (.m4a), usando o codificador do próprio Windows
# (Media Foundation, via Windows.Media.Transcoding). Não precisa instalar nada.
# Chamado por ferramentas/processar_historia.py (não precisa rodar à mão):
#   powershell -NoProfile -ExecutionPolicy Bypass -File ferramentas/converter_fala.ps1 entrada.wav saida.m4a 48
# Saída: AAC-LC, mono, 24 000 Hz, <kbps> kbit/s.
# ============================================================================
param([string]$entrada, [string]$saida, [int]$kbps = 48)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Esperar($op, [Type]$tipo) { $t = $asTask.MakeGenericMethod($tipo).Invoke($null, @($op)); $t.Wait(-1) | Out-Null; $t.Result }
$asTaskAcao = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1' })[0]
[Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime] | Out-Null
[Windows.Media.Transcoding.MediaTranscoder, Windows.Media.Transcoding, ContentType = WindowsRuntime] | Out-Null
[Windows.Media.MediaProperties.MediaEncodingProfile, Windows.Media.MediaProperties, ContentType = WindowsRuntime] | Out-Null
$src = Esperar ([Windows.Storage.StorageFile]::GetFileFromPathAsync($entrada)) ([Windows.Storage.StorageFile])
$pasta = Esperar ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync([IO.Path]::GetDirectoryName($saida))) ([Windows.Storage.StorageFolder])
$dst = Esperar ($pasta.CreateFileAsync([IO.Path]::GetFileName($saida), [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
$perfil = [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateM4a([Windows.Media.MediaProperties.AudioEncodingQuality]::Low)
$perfil.Audio.ChannelCount = 1
$perfil.Audio.SampleRate = 24000
$perfil.Audio.Bitrate = $kbps * 1000
$tr = New-Object Windows.Media.Transcoding.MediaTranscoder
$prep = Esperar ($tr.PrepareFileTranscodeAsync($src, $dst, $perfil)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
if (-not $prep.CanTranscode) { throw "Nao da para converter: $($prep.FailureReason)" }
$t = $asTaskAcao.MakeGenericMethod([double]).Invoke($null, @($prep.TranscodeAsync())); $t.Wait(-1) | Out-Null
Write-Output ("ok " + (Get-Item $saida).Length)
