# Junta todo el simulador en un solo archivo (simulador-movil.html) que funciona sin internet.
# Vuelve a ejecutarlo si cambias algo en css/ o js/.
$raiz = $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding($false)
function Read-Texto($ruta) { [IO.File]::ReadAllText((Join-Path $raiz $ruta), $utf8) }
$html = Read-Texto 'index.html'
$html = [regex]::Replace($html, '<link rel="stylesheet" media="print"[^>]*>\r?\n', '')
$html = [regex]::Replace($html, '<link rel="stylesheet" href="(css/[^"]+)">', { param($m) "<style>`n" + (Read-Texto $m.Groups[1].Value) + '</style>' })
$html = [regex]::Replace($html, '<script src="(js/[^"]+)"></script>', { param($m) "<script>`n" + (Read-Texto $m.Groups[1].Value) + '</script>' })
[IO.File]::WriteAllText((Join-Path $raiz 'simulador-movil.html'), $html, $utf8)
"Listo: simulador-movil.html ({0:N0} KB)" -f ((Get-Item (Join-Path $raiz 'simulador-movil.html')).Length / 1KB)
