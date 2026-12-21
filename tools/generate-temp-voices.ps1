# Temporary local speech until the recorded cast arrives. Requires Windows Speech and ffmpeg.
param([string]$OutputDirectory = (Join-Path $PSScriptRoot '../public/assets/voices'))
Add-Type -AssemblyName System.Speech
$ErrorActionPreference = 'Stop'
$ffmpeg = (Get-Command ffmpeg).Source
New-Item -ItemType Directory -Force $OutputDirectory | Out-Null
$voices = @{ a='Microsoft David Desktop'; b='Microsoft Zira Desktop'; c='Microsoft Mark' }
$lines = @{
  fight_what='What?!'
  fight_lets_go="Let's go!"
  fight_hah='Hah!'
  fight_hiyah='Hi-yah!'
  fight_oof='Oof!'
  fight_dynomite='Dynamite!'
  slot_oh_baby='Oh, baby!'
  slot_jackpot='Jackpot!'
  slot_look_at_that='Look at that!'
  bonus_groovy='Groovy!'
  bonus_cookin="Now we're cookin'!"
  story_aha='Aha!'
}
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
  foreach ($voice in $voices.Keys) {
    $synth.SelectVoice($voices[$voice])
    foreach ($line in $lines.Keys) {
      $target = Join-Path $OutputDirectory ("${line}_${voice}.ogg")
      if (Test-Path -LiteralPath $target) { continue }
      $temp = [IO.Path]::GetTempFileName()
      try {
        $synth.SetOutputToWaveFile($temp)
        $synth.Speak($lines[$line])
        $synth.SetOutputToNull()
        & $ffmpeg -v error -y -i $temp -c:a libvorbis -q:a 4 $target
        if ($LASTEXITCODE -ne 0) { throw 'Audio conversion failed' }
      } finally { if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp } }
    }
  }
} finally { $synth.Dispose() }
