<#
  Zihin Bahçesi — IIS kurulum betiği (Windows Server, YÖNETİCİ olarak çalıştırın).
  Kullanım:  .\iis-kur.ps1 -Klasor "D:\Siteler\guzel" -Alan "guzel.net.tr"
  Ne yapar: IIS özelliklerini ve .NET 10 Hosting Bundle varlığını denetler, "Yönetilen kod yok" uygulama havuzu
  ve site oluşturur (http:80, alan + www), App_Data/logs klasörlerine havuz kimliğine yazma izni verir.
  HTTPS sertifikası için win-acme (wacs.exe) ya da kurumsal sertifika kullanın; sertifika bağlandıktan sonra
  appsettings.Production.json içinde "ZorunluHttps": true yapın.
#>
param(
  [Parameter(Mandatory)][string]$Klasor,
  [string]$Alan = "guzel.net.tr",
  [string]$SiteAdi = "ZihinBahcesi"
)
$ErrorActionPreference = "Stop"
if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) { throw "Yönetici olarak çalıştırın." }
if (-not (Test-Path "$Klasor\ZihinBahcesi.dll")) { throw "$Klasor içinde ZihinBahcesi.dll yok. Önce deploy klasörünün içeriğini oraya kopyalayın." }

# 1) IIS özellikleri
foreach ($f in "IIS-WebServerRole","IIS-WebServer","IIS-StaticContent","IIS-DefaultDocument","IIS-HttpErrors","IIS-RequestFiltering","IIS-HttpCompressionStatic","IIS-ManagementConsole") {
  Enable-WindowsOptionalFeature -Online -FeatureName $f -All -NoRestart | Out-Null
}

# 2) .NET 10 Hosting Bundle (AspNetCoreModuleV2 + runtime)
$modul = Test-Path "$env:ProgramFiles\IIS\Asp.Net Core Module\V2\aspnetcorev2.dll"
$bagimsiz = Test-Path "$Klasor\System.Private.CoreLib.dll"
$runtime = $bagimsiz -or ((& dotnet --list-runtimes 2>$null) -match "Microsoft.AspNetCore.App 10\.")
if (-not $modul -or -not $runtime) {
  Write-Warning ".NET 10 Hosting Bundle yok/eksik. https://dotnet.microsoft.com/download/dotnet/10.0 adresinden 'Hosting Bundle'ı kurun, sonra 'iisreset' ve bu betiği tekrar çalıştırın."
  return
}

Import-Module WebAdministration
# 3) Uygulama havuzu
if (-not (Test-Path "IIS:\AppPools\$SiteAdi")) { New-WebAppPool $SiteAdi | Out-Null }
Set-ItemProperty "IIS:\AppPools\$SiteAdi" managedRuntimeVersion ""
Set-ItemProperty "IIS:\AppPools\$SiteAdi" processModel.loadUserProfile $true
Set-ItemProperty "IIS:\AppPools\$SiteAdi" startMode "AlwaysRunning"

# 4) Site
if (Get-Website -Name $SiteAdi -ErrorAction SilentlyContinue) { Remove-Website -Name $SiteAdi }
New-Website -Name $SiteAdi -PhysicalPath $Klasor -ApplicationPool $SiteAdi -HostHeader $Alan -Port 80 | Out-Null
New-WebBinding -Name $SiteAdi -Protocol http -Port 80 -HostHeader "www.$Alan"

# 5) Yazma izinleri
foreach ($k in "App_Data","logs") {
  New-Item -ItemType Directory -Force -Path "$Klasor\$k" | Out-Null
  icacls "$Klasor\$k" /grant "IIS AppPool\${SiteAdi}:(OI)(CI)M" | Out-Null
}
Write-Host "Tamam. http://$Alan açılmalı. İlk yönetici parolası: $Klasor\App_Data\ilk-yonetici.txt (ilk istekten sonra oluşur)."
Write-Host "Sonraki adım: HTTPS sertifikası bağlayın, sonra appsettings.Production.json'da ZorunluHttps=true yapın."
