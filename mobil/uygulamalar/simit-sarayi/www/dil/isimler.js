"use strict";
// Simit Sarayı · ülkelere göre müdavim adları  [tam ad, kısa ad]
// Türkçe adlar veri.js'te durur. Her müdavim rolünü ve yaşını korur:
// nevin emekli kadın öğretmen · kerem sekiz yaşında oğlan · melis genç kadın keman öğrencisi
// sinan orta yaşlı erkek memur · rasim yaşlı erkek balıkçı
// Mahalleler (Balat, Kadıköy, Eminönü) her dilde İstanbul'da kalır: oyunun teması İstanbul.
const ISIMLER = {
  en: { nevin: ["Miss Edith", "Edith"], kerem: ["Tommy", "Tommy"], melis: ["Molly", "Molly"], sinan: ["Mr. Simon", "Simon"], rasim: ["Skipper Ray", "Ray"] },
  de: { nevin: ["Lehrerin Hilde", "Hilde"], kerem: ["Paul", "Paul"], melis: ["Marie", "Marie"], sinan: ["Herr Stefan", "Stefan"], rasim: ["Fischer Hein", "Hein"] },
  fr: { nevin: ["Madame Colette", "Colette"], kerem: ["Théo", "Théo"], melis: ["Margot", "Margot"], sinan: ["Monsieur Simon", "Simon"], rasim: ["Père Marcel", "Marcel"] },
  it: { nevin: ["Maestra Rita", "Rita"], kerem: ["Tommaso", "Tommaso"], melis: ["Martina", "Martina"], sinan: ["Signor Sandro", "Sandro"], rasim: ["Zio Pino", "Pino"] },
  es: { nevin: ["Doña Elena", "Elena"], kerem: ["Pablito", "Pablito"], melis: ["Marina", "Marina"], sinan: ["Don Sergio", "Sergio"], rasim: ["Tío Ramón", "Ramón"] },
  pt: { nevin: ["Dona Graça", "Graça"], kerem: ["Tomás", "Tomás"], melis: ["Matilde", "Matilde"], sinan: ["Sr. Sérgio", "Sérgio"], rasim: ["Mestre Zé", "Zé"] },
  nl: { nevin: ["Juf Annie", "Annie"], kerem: ["Joep", "Joep"], melis: ["Mila", "Mila"], sinan: ["Meneer Bas", "Bas"], rasim: ["Visser Klaas", "Klaas"] },
  pl: { nevin: ["Pani Irena", "Irena"], kerem: ["Staś", "Staś"], melis: ["Magda", "Magda"], sinan: ["Pan Sławek", "Sławek"], rasim: ["Pan Rysiek", "Rysiek"] },
  ru: { nevin: ["Нина Петровна", "Нина Петровна"], kerem: ["Петя", "Петя"], melis: ["Лиза", "Лиза"], sinan: ["Сергей", "Сергей"], rasim: ["Дед Матвей", "Матвей"] },
  zh: { nevin: ["林老师", "林老师"], kerem: ["小明", "小明"], melis: ["小雪", "小雪"], sinan: ["张先生", "张先生"], rasim: ["渔夫老李", "老李"] },
  ja: { nevin: ["花子先生", "花子先生"], kerem: ["ゆうた", "ゆうた"], melis: ["さくら", "さくら"], sinan: ["佐藤さん", "佐藤さん"], rasim: ["源じい", "源じい"] },
  ko: { nevin: ["정순 선생님", "정순 선생님"], kerem: ["민호", "민호"], melis: ["지은", "지은"], sinan: ["김 주무관", "김 주무관"], rasim: ["박 할아버지", "박 할아버지"] },
  ar: { nevin: ["الأستاذة سعاد", "سعاد"], kerem: ["سامي", "سامي"], melis: ["ليلى", "ليلى"], sinan: ["الأستاذ عادل", "عادل"], rasim: ["العم صابر", "صابر"] },
  hi: { nevin: ["सरला मैडम", "सरला"], kerem: ["चिंटू", "चिंटू"], melis: ["तारा", "तारा"], sinan: ["वर्मा जी", "वर्मा जी"], rasim: ["रामू काका", "रामू काका"] },
  id: { nevin: ["Bu Guru Ratna", "Bu Ratna"], kerem: ["Adit", "Adit"], melis: ["Laras", "Laras"], sinan: ["Pak Budi", "Pak Budi"], rasim: ["Pak Darmo", "Pak Darmo"] },
};
