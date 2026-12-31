#!/usr/bin/perl
# app/build.gradle'ye imza yapılandırmasını yerinde ekler (eski ek blok varsa temizler). Kullanım: perl imzala.pl dosya
use strict; local $/; my $f = shift; open(F, "<:utf8", $f) or die; my $s = <F>; close F;
$s =~ s/\ndef zbImza = new Properties\(\); def zbDosya.*\z/\n/s;
unless ($s =~ /zbImza/) {
  $s =~ s/\nandroid \{/\ndef zbImza = new Properties()\ndef zbDosya = file("D:\/SourceCodes\/Games\/mobil\/anahtar\/imza.properties")\nif (zbDosya.exists()) { zbDosya.withInputStream { zbImza.load(it) } }\n\nandroid {/;
  $s =~ s/    buildTypes \{\n        release \{\n/    signingConfigs {\n        release {\n            if (zbDosya.exists()) {\n                storeFile = file(zbImza.getProperty("storeFile"))\n                storePassword = zbImza.getProperty("storePassword")\n                keyAlias = zbImza.getProperty("keyAlias")\n                keyPassword = zbImza.getProperty("keyPassword")\n            }\n        }\n    }\n    buildTypes {\n        release {\n            if (zbDosya.exists()) { signingConfig = signingConfigs.release }\n/;
}
open(F, ">:utf8", $f) or die; print F $s; close F;
