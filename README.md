# Butiksindex

**Butiksindex** är ett promptbibliotek för butikschefer som använder **Microsoft Copilot Chat (Basic) med arbetskonto**, inte GitHub Copilot. Välj en färdig instruktion och använd den med din PDF- eller Excel-rapport i chatten. Börja med **Följ upp gårdagens försäljning** för att jämföra dagskassan med målet.

Verktyget skapar instruktioner. Det utför inte analysen, publicerar inte scheman och är inte anslutet till butikens system. Svaret visas i din separata chatt med Copilot. Formen är inspirerad av Weekday, men Butiksindex är fristående och har ingen officiell koppling till Weekday.

![Butiksindex med sökning, kategorier och mallkort](docs/screenshot.png)

## Använd biblioteket

1. Öppna en mall. Om allt står i filen behöver du inte fylla i något. Saknas till exempel gårdagens mål kan du lägga till det under **Lägg till uppgifter som saknas i filen**.
2. Välj **Kopiera instruktion** eller tryck `Ctrl`/`⌘` + `Enter`. Klistra in texten i [Microsoft Copilot Chat](https://m365.cloud.microsoft/chat) med ditt arbetskonto.
3. Bifoga PDF- eller Excel-filen **i chatten**, inte på Butiksindex, och skicka. Saknas knappen för att bifoga kan du klistra in ett kort utdrag med rubriker.
4. Jämför svaret med originalet innan du använder det. Det är butikschefen som godkänner schemat.

Sök med `/` och filtrera efter kategori, **Favoriter**, **Senast använda** eller **Mina mallar**. Dela bara godkänt underlag och ta bort namn och kunduppgifter.

## Arbetsområden

Biblioteket innehåller 15 svenska mallar: 10 för försäljning, 3 för bemanning och 2 för medarbetarenkäter.

| Område | Exempel på frågor |
| --- | --- |
| Försäljning | Hur gick gårdagen mot mål? Vad förklarar försäljningsförändringen? När är rusningstiderna? |
| Bemanning | Vem täcker kassa och provrum under rasten? Vem täcker en lucka med kort varsel? |
| Medarbetarenkäter | Vilka teman återkommer i svaren? Vilka åtgärder gör vi de närmaste 30 dagarna? |

## Egna mallar, import och export

Välj **Ny mall** eller **Duplicera** i en befintlig mall. Fält skrivs inom dubbla klamrar, till exempel `{{rapportperiod}}`. **Exportera** laddar ned dina egna mallar som `butiksindex-mallar.json`, och **Importera** läser tillbaka filen. Befintliga mallar skrivs inte över.

## Uppgifter och integritet

Fältvärden finns bara i flikens minne och töms när sidan laddas om. Egna mallar, favoriter, användningshistorik, tema och sortering sparas i `localStorage` under `copilot-prompt-dashboard:v1`. Spara aldrig verkliga personaluppgifter eller enkätsvar i egna mallar. **Rensa data** tar bort sparade data efter bekräftelse.

## Projektstruktur

```text
index.html          Sidstruktur och dialogrutor
css/styles.css      Formgivning, teman och responsiv layout
js/lib.js           Fält, sökning, sortering, statistik och import
js/templates.js     Inbyggda mallar och gemensamma kategoriinstruktioner
js/app.js           Gränssnitt, händelser och lokal lagring
tests/              Enhetstester och webbläsartester
```

Behåll mallarnas id så att favoriter och användningshistorik fortsätter att fungera. Fälthjälp hör hemma i `FIELD_HINTS` i `js/app.js`.

## Kör och testa

Öppna `index.html` i en modern webbläsare, eller kör `python3 -m http.server 8000`. Hemsidan kan publiceras på en statisk webbserver, exempelvis GitHub Pages. Testerna kräver Node 18 eller senare:

```sh
node --test tests/*.test.js
CHROMIUM_BIN=/sökväg/till/chromium node --test tests/browser.test.js
```
