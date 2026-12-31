<#
  Güncelleme: yeni paketi kopyalarken App_Data'ya (veritabanı) DOKUNMAZ.
  Kullanım:  .\guncelle.ps1 -Kaynak "C:\Temp\deploy" -Klasor "D:\Siteler\guzel" -SiteAdi ZihinBahcesi
#>
param([Parameter(Mandatory)][string]$Kaynak, [Parameter(Mandatory)][string]$Klasor, [string]$SiteAdi = "ZihinBahcesi")
$ErrorActionPreference = "Stop"
Import-Module WebAdministration
$yedek = "$Klasor\..\yedek-$(Get-Date -Format yyyyMMdd-HHmmss)"
Stop-WebAppPool $SiteAdi; Start-Sleep 2
New-Item -ItemType Directory -Force -Path $yedek | Out-Null
Copy-Item "$Klasor\App_Data" "$yedek\App_Data" -Recurse -ErrorAction SilentlyContinue
robocopy $Kaynak $Klasor /E /XD App_Data logs /XF appsettings.Production.json | Out-Null
Start-WebAppPool $SiteAdi
Write-Host "Güncellendi. Veritabanı yedeği: $yedek"
