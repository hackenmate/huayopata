$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath((Join-Path $env:HV_PREVIEW_ROOT 'dist'))
$prefix = $root.TrimEnd([IO.Path]::DirectorySeparatorChar) + [IO.Path]::DirectorySeparatorChar
$mime = @{'.html'='text/html; charset=utf-8';'.css'='text/css; charset=utf-8';'.js'='text/javascript; charset=utf-8';'.json'='application/json; charset=utf-8';'.svg'='image/svg+xml';'.png'='image/png';'.jpg'='image/jpeg';'.jpeg'='image/jpeg';'.webp'='image/webp';'.avif'='image/avif';'.ico'='image/x-icon';'.woff'='font/woff';'.woff2'='font/woff2';'.mp4'='video/mp4';'.webm'='video/webm'}
$listener = New-Object Net.Sockets.TcpListener([Net.IPAddress]::Loopback, 0)
$listener.Start()
$url = "http://127.0.0.1:$($listener.LocalEndpoint.Port)/"
Write-Host "Huayopata Viva - $url"
Write-Host 'Cierra esta ventana para finalizar.'
Start-Process $url
try {
  while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
      $client.ReceiveTimeout = 5000
      $client.SendTimeout = 15000
      $stream = $client.GetStream()
      $reader = New-Object IO.StreamReader($stream, [Text.Encoding]::ASCII, $false, 1024, $true)
      $request = $reader.ReadLine()
      if (-not $request) { continue }
      $header = @{}
      while ($line = $reader.ReadLine()) {
        if ($line -match '^([^:]+):\s*(.*)$') { $header[$matches[1]] = $matches[2] }
      }
      $parts = $request.Split(' ')
      if ($parts.Count -lt 2) { continue }
      $method = $parts[0]
      $code = '200 OK'
      $file = $null
      try {
        $relative = [Uri]::UnescapeDataString(($parts[1] -split '\?',2)[0]).TrimStart('/')
        $candidate = [IO.Path]::GetFullPath((Join-Path $root $relative))
        if (($candidate -eq $root) -or $candidate.StartsWith($prefix,[StringComparison]::OrdinalIgnoreCase)) {
          if ([IO.Directory]::Exists($candidate)) { $candidate = Join-Path $candidate 'index.html' }
          if ([IO.File]::Exists($candidate)) { $file = $candidate }
        }
      } catch {}
      if (-not $file) { $code = '404 Not Found'; $file = Join-Path $root '404.html' }
      $bytes = [IO.File]::ReadAllBytes($file)
      $type = $mime[[IO.Path]::GetExtension($file)]
      if (-not $type) { $type = 'application/octet-stream' }
      $start = 0; $end = $bytes.Length - 1; $extra = ''
      if ($method -notin @('GET','HEAD')) { $code = '405 Method Not Allowed'; $end = -1 }
      elseif ($code -eq '200 OK' -and $header['Range'] -match '^bytes=(\d*)-(\d*)$' -and $bytes.Length -gt 0) {
        if ($matches[1]) {
          $start = [long]$matches[1]
          if ($matches[2]) { $end = [Math]::Min([long]$matches[2],$end) }
        } elseif ($matches[2]) { $start = [Math]::Max(0,$bytes.Length-[long]$matches[2]) }
        if ($start -gt $end) { $code = '416 Range Not Satisfiable'; $extra = "Content-Range: bytes */$($bytes.Length)`r`n"; $start=0; $end=-1 }
        else { $code = '206 Partial Content'; $extra = "Content-Range: bytes $start-$end/$($bytes.Length)`r`n" }
      }
      $length = [Math]::Max(0,$end-$start+1)
      $response = "HTTP/1.1 $code`r`nContent-Type: $type`r`nContent-Length: $length`r`nAccept-Ranges: bytes`r`nCache-Control: no-cache`r`nConnection: close`r`n$extra`r`n"
      $raw = [Text.Encoding]::ASCII.GetBytes($response)
      $stream.Write($raw,0,$raw.Length)
      if ($method -ne 'HEAD' -and $length -gt 0) { $stream.Write($bytes,[int]$start,[int]$length) }
      $stream.Flush()
    } catch { Write-Verbose $_ }
    finally { $client.Close() }
  }
} finally { $listener.Stop() }
