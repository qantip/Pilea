# Pilea: plán

Příprava na teoretickou část zkoušky odborné způsobilosti pro zbrojní oprávnění.
Stav: **čeká na schválení.** Kód aplikace zatím neexistuje.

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

**Neověřeno:** velikost, datum a podoba souboru otázek. Weby mv.gov.cz a policie.gov.cz při přípravě plánu vracely chybu 503.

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
| Počet položek | Zjistí se z oficiálního souboru |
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
| `index.html`, `manifest.webmanifest` | Převzít kostru, vyměnit texty; ikony chybí |
| `sw.js` | Opravit: dnes maže **všechny** cizí cache na stejné adrese, tedy i Salixu. Mazat jen `pilea-*` |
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
| 1 | Prohlédnout PDF, navrhnout formát `questions.js` | Víme, jak jsou označeny správné odpovědi a kde jsou obrázky; formát nese datum souboru | **Opus** | PDF od uživatele |
| 2 | Převod PDF do `questions.js` a test obsahu | Počty po blocích sedí s PDF, vždy 3 možnosti a 1 správná, žádné duplicity, stálá ID | Sonnet | 1 |
| 2b | Kontrola převodu | 30 náhodných otázek a všechny s obrázkem porovnány s PDF; nalezeny odpovědi typu „a i b“, které se nesmí míchat | **Opus** | 2 |
| 3 | Plánování učení do data zkoušky (`srs.js`) | Testy projdou pro termín za 3, 14 a 60 dní, pro termín v minulosti i bez termínu | **Opus** | 1 |
| 4 | Kostra: HTML, manifest, `sw.js`, ikony, písma uložená v aplikaci | Funguje offline, cache Salixu zůstane | Haiku, `sw.js` Sonnet | 0 |
| 5 | Učení a profily | Celá dávka jde projít na 375 px i jen klávesnicí | Sonnet | 2b, 3, 4 |
| 6 | Zkouška nanečisto | Skladba, čas a hranice 26/28 pokryté testem; obnovení stránky čas nevynuluje | Sonnet | 5 |
| 7 | Přehled otázek, statistiky, nastavení, export a import | Import odmítne vadný soubor a nepřepíše data | Sonnet | 6 |
| 8 | Přiřazení paragrafů | Každý odkaz ověřen proti textu zákona; nejisté zůstanou prázdné | Sonnet návrh, **Opus** kontrola | 2b |
| 9 | Závěrečná kontrola a nasazení | Průchod na telefonu, přístupnost, revize kódu | **Opus** kontrola, Haiku testy | 7, 8 |

První použitelná verze je po úloze 6. Paragrafy (8) ji neblokují.

## 7. Rizika

- **Chybný převod správné odpovědi** naučí člověka špatně. Proto 2b dělá jiný model než 2.
- **Ministerstvo soubor změní.** Aplikace ukazuje datum souboru a stálá ID zachovají postup u nezměněných otázek.
- **Hádání:** se třemi možnostmi vyjde třetina odpovědí náhodou, jedna správná odpověď proto neznamená „umím“.

## 8. Vynecháno

Účty a server, praktická část zkoušky, psaná vysvětlení, automatické hlídání aktualizací, další jazyky.
