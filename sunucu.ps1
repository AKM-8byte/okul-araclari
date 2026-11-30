# Okul Araçları — taşınabilir yerel sunucu (kurulum gerektirmez, yalnızca Windows PowerShell)
# Kullanım: Baslat.bat dosyasına çift tıklayın.
param([int]$Port = 8765, [switch]$NoBrowser)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$rootSep = $root.TrimEnd('\') + '\'      # "Okul Araçları-yedek" gibi kardeş klasörler kök sayılmasın
$url  = "http://127.0.0.1:$Port/"
$data = Join-Path $root 'veri'
$mime = @{
  '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8'
  '.json'='application/json; charset=utf-8'; '.webmanifest'='application/manifest+json; charset=utf-8'
  '.png'='image/png'; '.jpg'='image/jpeg'; '.svg'='image/svg+xml'; '.woff2'='font/woff2'; '.ico'='image/x-icon'
}
# Yalnızca uygulama dosyaları sunulur; veri/, .git, yedekler ve kökteki diğer dosyalar sunulmaz
$allowFiles = @('index.html', 'sw.js', 'manifest.webmanifest')
$allowDirs  = '^(araclar|assets)\\'

# Gizli başlatılan bu pencereyi gerektiğinde görünür yapmak için
Add-Type -Namespace OA -Name Win -MemberDefinition @'
[DllImport("kernel32.dll")] public static extern System.IntPtr GetConsoleWindow();
[DllImport("user32.dll")] public static extern bool ShowWindow(System.IntPtr h, int n);
'@
function Show-Console { [void][OA.Win]::ShowWindow([OA.Win]::GetConsoleWindow(), 5) }

function Find-Browser {
  @(
    "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
    "$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
    "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
  ) | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
}

# Edge/Chrome uygulama penceresi; veriler bu klasördeki "veri" dizininde saklanır (taşınabilir)
function Open-App($browser) {
  Start-Process $browser -ArgumentList "--app=$url", "--user-data-dir=`"$data`"", '--no-first-run', '--no-default-browser-check' -PassThru
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($url)
try { $listener.Start() }
catch {
  # Port doluysa Okul Araçları zaten açıktır. Aynı "veri" profiliyle yeni pencere açılır;
  # varsayılan tarayıcıda açılsaydı veriler (başka profilde oldukları için) görünmezdi.
  if (-not $NoBrowser) {
    $b = Find-Browser
    if ($b) { [void](Open-App $b) } else { Start-Process $url }
  }
  exit
}

$proc = $null
if (-not $NoBrowser) {
  $browser = Find-Browser
  if ($browser) {
    $proc = Open-App $browser
  } else {
    # Edge/Chrome yok: sunucunun kapanabilmesi için pencere görünür kalır
    Show-Console
    Write-Host ''
    Write-Host '  Okul Araçları çalışıyor: ' -NoNewline; Write-Host $url -ForegroundColor Cyan
    Write-Host '  Edge veya Chrome bulunamadı; varsayılan tarayıcıda açıldı.'
    Write-Host '  Not: bu durumda veriler veri/ klasörüne değil, o tarayıcının kendi profiline kaydedilir.'
    Write-Host ''
    Write-Host '  Kapatmak için bu pencereyi kapatın.' -ForegroundColor Yellow
    Start-Process $url
  }
}

try {
  while ($listener.IsListening) {
    $task = $listener.GetContextAsync()
    while (-not $task.Wait(1000)) {
      if ($proc -and $proc.HasExited) { $listener.Stop(); exit }   # pencere kapandı -> sunucuyu kapat
    }
    $ctx = $task.Result
    try {
      $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
      if ($rel -eq '') { $rel = 'index.html' }
      $path = [IO.Path]::GetFullPath((Join-Path $root $rel))
      $sub = if ($path.StartsWith($rootSep, [StringComparison]::OrdinalIgnoreCase)) { $path.Substring($rootSep.Length) } else { $null }
      $allowed = $sub -and (($allowFiles -contains $sub) -or ($sub -match $allowDirs))
      if ($allowed -and (Test-Path -LiteralPath $path -PathType Leaf)) {
        $bytes = [IO.File]::ReadAllBytes($path)
        $ext = [IO.Path]::GetExtension($path).ToLower()
        $ctx.Response.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
        $ctx.Response.Headers['Cache-Control'] = 'no-cache'
        $ctx.Response.Headers['X-Content-Type-Options'] = 'nosniff'
        $ctx.Response.ContentLength64 = $bytes.Length
        $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
      } else { $ctx.Response.StatusCode = 404 }
    } catch { $ctx.Response.StatusCode = 500 }
    finally { $ctx.Response.Close() }
  }
} finally { $listener.Close() }
