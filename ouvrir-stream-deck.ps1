# Raccourci "Stream Deck" du bureau : lance le bot (appli MissGysmo Twitch) s'il ne tourne pas
# encore, attend qu'il réponde, puis ouvre le deck dans sa propre fenêtre (Edge en mode appli).
$port = 3000
$url = "http://localhost:$port/deck/"
$exe = Join-Path $PSScriptRoot 'dist\MissGysmo Twitch 1.0.0.exe'

function Test-Bot {
  try {
    $c = New-Object Net.Sockets.TcpClient
    $c.Connect('127.0.0.1', $port)
    $c.Close()
    return $true
  } catch { return $false }
}

if (-not (Test-Bot)) {
  if (-not (Test-Path $exe)) {
    Add-Type -AssemblyName PresentationFramework
    [System.Windows.MessageBox]::Show("Appli du bot introuvable :`n$exe", 'Stream Deck') | Out-Null
    exit 1
  }
  Start-Process -FilePath $exe -WorkingDirectory (Split-Path $exe)
  # L'appli portable se décompresse avant de démarrer : jusqu'à 90 s au premier lancement.
  for ($i = 0; $i -lt 90 -and -not (Test-Bot); $i++) { Start-Sleep -Seconds 1 }
}

$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
if (Test-Path $edge) {
  Start-Process -FilePath $edge -ArgumentList "--app=$url", '--window-size=520,760'
} else {
  Start-Process $url
}
