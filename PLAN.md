# Pilea: plán

Příprava na teoretickou část zkoušky odborné způsobilosti pro zbrojní oprávnění.
Stav: schváleno 27. 12. 2026. **Hotové úlohy: 0 až 9.** Zbývá zkouška na skutečném telefonu. Nasazeno 27. 12. 2026 na https://qantip.github.io/Pilea/ (GitHub Pages, větev `main`, repozitář proto musí zůstat veřejný). Úloha 2c čeká na web MV. Test: `node test.js`.

## 1. Fakta o zkoušce

Zdroj: [zákon č. 90/2024 Sb.](https://www.zakonyprolidi.cz/cs/2024-90) a [nařízení vlády č. 238/2025 Sb.](https://www.zakonyprolidi.cz/cs/2025-238), obojí účinné od 1. 1. 2026.

| Pravidlo | Hodnota | Zdroj |
|---|---|---|
| Počet otázek | 30 | zákon § 20 odst. 3 |
| Čas | nejdéle 40 minut | zákon § 20 odst. 3 |
| Úspěch, obecné oprávnění | alespoň 26 správně | zákon § 20 odst. 3 |
| Úspěch, rozšířené oprávnění | alespoň 28 správně | zákon § 20 odst. 3 |
| Odpovědi | 3 možnosti, 1 správná | nařízení § 12 odst. 2 |
| Skladba | 17 právo, 5 nauka o zbraních a střelivu, 5 bezpečné zacházení, 3 zdravotnické minimum | nařízení § 12 odst. 2 |
| Otázky | zveřejňuje Ministerstvo vnitra včetně správných odpovědí | zákon § 27 odst. 1 |

**Soubor otázek:** 837 otázek platných od 1. 1. 2026: 561 zákon o zbraních, 48 prováděcí předpisy, 39 jiné předpisy, 151 nauka, 38 zdravotnické minimum. 71 otázek má obrázek (34 různých).

**Původ:** web MV je po kyberútoku mimo provoz, proto je `questions.js` sloučený ze dvou veřejných kopií: [Střelecká škola Fišer](https://www.strelecka-skola.cz/testove-otazky-2026) (základ textu) a [zbranekvalitne.cz](https://zbranekvalitne.cz/zbrojni-prukaz/testove-otazky?verze=20260101) (kontrola).
- Správná odpověď se shoduje u 835 otázek. U 716 a 717 ji druhá kopie nevyznačuje; potvrdil ji třetí zdroj (yurkap.com, jen kontrola, nic převzato).
- Text se lišil u 85 otázek jen chybami převodu z PDF (chybějící háčky, „ti“, závorky); opraveno.
- **Zbývá porovnat s originálem MV**, až web poběží. Do té doby není jisté, že kopie obsahují poslední aktualizaci.

## 2. Rozhodnutí

| Téma | Rozhodnutí |
|---|---|
| Oprávnění | Obecné i rozšířené, volba v profilu; mění jen hranici úspěchu |
| Uživatelé | Autor a pár známých; statický web, bez účtů, data v zařízení |
| Tempo | Uživatel zadá datum zkoušky |
| Po chybě | Správná odpověď a odkaz na paragraf |

Předpoklady (oprav, pokud nesedí): rozhraní jen česky, název Pilea, bez build kroku a závislostí, profily od začátku.

## 3. Zadání podle DESIGN-FUNDAMENTALS, sekce 1

| Otázka | Pilea |
|---|---|
| Kdo se učí | Dospělý uchazeč, často bez znalosti práva |
| Položka | Jedna oficiální otázka |
| Dvě strany | Otázka ↔ správná odpověď |
| Počet položek | 837 |
| Pořadí | Bloky střídavě v poměru zkoušky, aby šel test zkoušet brzy |
| Co se plete | Otázky s podobným zněním, lhůty a čísla |
| Další správné odpovědi | Žádné |
| Skutečné použití | Zkouška nanečisto |
| Pravidla na pozadí | Odkaz na paragraf; bez vlastních lekcí |
| Varianty | Obecné, rozšířené |
| Kdo ověří obsah | Oficiální soubor MV; paragrafy namátkou autor |

## 4. Co jde převzít ze Salixu

| Soubor | Použití |
|---|---|
| `styles.css` | Převzít, smazat styly pro písmena, doplnit textové odpovědi |
| `index.html`, `manifest.webmanifest` | Převzít kostru, vyměnit texty; ikony jsou nové |
| `sw.js` | Opravit: dnes maže **všechny** cizí cache na stejné adrese, tedy i Salixu. Mazat jen `pilea-*` (hotovo). Dokud se stejně neopraví i Salix, na společné adrese smaže cache Pilee |
| `srs.js` | Nahradit. Chce asi 9 správných odpovědí na položku, 3 nové naráz a jedna zapomenutá zastaví všechny nové. Na stovky otázek s termínem to nestačí |
| `app.js`, `grammar.js`, `test.js` | Ve složce nejsou, rozhraní se píše znovu |

## 5. Obrazovky

1. **Učení:** kolik zbývá do zkoušky, dnešní dávka, jedno tlačítko.
2. **Zkouška:** 30 otázek 17/5/5/3 z celého souboru, 40 minut, vyhodnocení až na konci. Výjimka z pravidla „ptej se jen na naučené“; aplikace na to upozorní.
3. **Otázky:** přehled s hledáním a filtrem podle bloku a stavu.
4. **Statistiky:** úspěšnost po blocích a historie zkoušek.
5. **Nastavení:** oprávnění, datum zkoušky, vzhled, export a import postupu.

## 6. Úlohy a modely

Jdou po sobě; úlohy 5 až 7 sahají do stejného `app.js`, proto ne souběžně.

| # | Úloha | Hotovo, když | Model | Závisí na |
|---|---|---|---|---|
| 0 | `git init`, první commit | Repozitář existuje | Haiku | |
| 1 | Prohlédnout zdroj, navrhnout formát `questions.js` | Víme, jak jsou označeny správné odpovědi a kde jsou obrázky; formát nese datum souboru | **Opus** | |
| 2 | Převod do `questions.js` a test obsahu | Počty po tématech sedí, vždy 3 možnosti a 1 správná, žádné duplicity, stálá ID | Sonnet | 1 |
| 2b | Zařadit otázky do bloků zkoušky | Každá otázka má blok; „bezpečné zacházení“ nemá v souboru MV vlastní téma, výběr je tedy náš a aplikace to přizná | Sonnet návrh, **Opus** kontrola | 2 |
| 2c | Kontrola proti originálu MV | Všech 837 otázek porovnáno s PDF z webu MV | Sonnet | web MV v provozu |
| 3 | Plánování učení do data zkoušky (`srs.js`) | Testy projdou pro termín za 3, 14 a 60 dní, pro termín v minulosti i bez termínu | **Opus** | 1 |
| 4 | Kostra: HTML, manifest, `sw.js`, ikony, písma uložená v aplikaci | Funguje offline, cache Salixu zůstane | Haiku, `sw.js` Sonnet | 0 |
| 5 | Učení a profily | Celá dávka jde projít na 375 px i jen klávesnicí | Sonnet | 2b, 3, 4 |
| 6 | Zkouška nanečisto | Skladba, čas a hranice 26/28 pokryté testem; obnovení stránky čas nevynuluje | Sonnet | 5 |
| 7 | Přehled otázek, statistiky, nastavení, export a import | Import odmítne vadný soubor a nepřepíše data | Sonnet | 6 |
| 8 | Přiřazení paragrafů | Každý odkaz ověřen proti textu zákona; nejisté zůstanou prázdné | Sonnet návrh, **Opus** kontrola | 2b |
| 9 | Závěrečná kontrola a nasazení | Průchod na telefonu, přístupnost, revize kódu | **Opus** kontrola, Haiku testy | 7, 8 |

První použitelná verze je po úloze 6. Paragrafy (8) ji neblokují.

**Jak dopadly úlohy 2b, 3, 5 a 6**
- Bezpečné zacházení je 56 otázek: 562–596, 780–799 a 696. Výběr je náš (`block` v `questions.js`).
- Otázka je „umím“ po správné odpovědi ve dvou různých dnech. Opakuje se po 1, 3, 7, 16 a 35 dnech, chyba ji vrací na začátek.
- Poslední pětina času do zkoušky je jen na opakování. Bez data přibývá 20 nových otázek denně.
- Nová otázka se rovnou ptá, bez úvodní karty z DESIGN-FUNDAMENTALS (u stovek otázek by zdvojnásobila čas).
- Zodpovězené otázky ze zkoušky se počítají i do učení.

- Záloha je jeden profil v souboru; načtení ho vždy přidá jako nový. Rozpracovaná zkouška se neukládá.

**Paragrafy (úloha 8)**
- Zdroj má 610 otázek. Zbylých 38 právních a bezpečnostních otázek nemá jedno jasné ustanovení, zůstaly bez zdroje. Nauka a zdravotnické minimum zdroj nemají.
- Návrhy od Sonnetu dokládá doslovná citace; každý se porovnal s textem předpisu a sporné přečetl Opus.
- **Rozpor v klíči ministerstva:** otázky 185 a 186 uvádějí pokutu do 50 000 Kč, zákon č. 90/2024 Sb. v § 142 odst. 6 písm. c) 100 000 Kč. Aplikace drží klíč ministerstva a zdroj u nich neukazuje. Ověřit, až web MV poběží.

**Vydání nové verze:** zvednout číslo v `CACHE` v `sw.js`, jinak se k uživatelům nedostane, a nahrát do `main`.

## 7. Rizika

- **Chybný převod správné odpovědi** naučí člověka špatně. Proto porovnání dvou kopií a úloha 2c.
- **Ministerstvo soubor změní.** Aplikace ukazuje datum souboru a stálá ID zachovají postup u nezměněných otázek.
- **Hádání:** se třemi možnostmi vyjde třetina odpovědí náhodou, jedna správná odpověď proto neznamená „umím“.

## 8. Vynecháno

Účty a server, praktická část zkoušky, psaná vysvětlení, automatické hlídání aktualizací, další jazyky.
