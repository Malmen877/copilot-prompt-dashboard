# Butiksindex

**Butiksindex** är ett promptbibliotek för butikschefer som använder **Microsoft Copilot Chat (Basic) med arbetskonto** — inte GitHub Copilot. Välj en färdig instruktion och använd den med din PDF- eller Excel-rapport i chatten. Börja med **Följ upp gårdagens försäljning** för att jämföra dagskassan med målet.

Verktyget skapar instruktioner. Det utför inte analysen, publicerar inte scheman och är inte anslutet till butikens kassa-, personal- eller kalkylsystem. Svaret visas i din separata chatt med Copilot. Den svartvita, redaktionella formen är inspirerad av Weekday; Butiksindex är en fristående tjänst utan officiell koppling till Weekday.

![Butiksindex med sökning, kategorier och mallkort](docs/screenshot.png)

## Använd biblioteket

1. Öppna en mall. Om allt står i filen behöver du inte fylla i något. Saknas till exempel gårdagens mål kan du lägga till det under **Lägg till uppgifter som saknas i filen**.
2. Välj **Kopiera instruktion** eller tryck `Ctrl`/`⌘` + `Enter`. Klistra in texten i en ny [Microsoft Copilot Chat](https://m365.cloud.microsoft/chat) med ditt arbetskonto.
3. Bifoga PDF- eller Excel-filen **i chatten**, inte på Butiksindex. Saknas knappen för att bifoga kan du klistra in de relevanta raderna med rubriker i stället. Skicka meddelandet.
4. Jämför svaret med originalet. Finns en skillnad mellan Copilots summa och rapportens total, red ut den innan du använder resultatet. Det är butikschefen som godkänner schemat.

Sök i titlar, sökord, beskrivningar och instruktioner. Tryck `/` för att komma till sökrutan. Filtrera efter kategori eller välj **Favoriter**, **Senast använda** eller **Mina mallar**. På mobil öppnar du **Filtrera biblioteket**. Under **Din användning** visas statistik för den här webbläsaren.

## Anpassat för Copilot Chat (Basic)

Mallarna ber Copilot läsa det du bifogar eller klistrar in, inte hämta uppgifter från Teams, SharePoint, e-post eller butikssystem. Resultatet visas som text eller tabeller i chatten. Ingen arbetsbok eller tidrapport ändras.

Tillgängliga funktioner och användningsgränser beror på kontot och organisationens inställningar. Dela bara godkänt underlag. Gör en kopia med enbart relevanta sidor eller blad, inte en hel personalfil med dolda flikar. Att ersätta namn med personalkoder gör inte automatiskt uppgifterna anonyma.

## Arbetsområden

Biblioteket innehåller 51 svenska mallar: 16 för försäljning, 19 för HR och bemanning samt 16 för medarbetarenkäter. Varje inbyggd mall ber om ett svar på enkel svenska.

| Område | Exempel på frågor |
| --- | --- |
| Försäljning | Hur gick gårdagen mot mål? Vad förklarar försäljningsförändringen? Hur påverkar returer eller varubrist? |
| Bemanning (HRM) | Vem täcker kassa och provrum under rasten? Vilka stämplingar saknas? Vilka schemaavvikelser behöver kontrolleras? |
| Medarbetarenkäter | Vilka teman återkommer? Är frågorna neutrala? Hur följer vi upp resultat integritetssäkert? |

Ange period, valuta, definitioner och jämförelsetal för försäljning. För scheman behövs personalkoder, roller, tillgänglighet, minsta bemanning och butikens bindande regler för arbetstid och vila. För enkäter behövs bland annat frågor, skalor, antal tillfrågade och svarande samt organisationens minsta redovisningsgrupp. Utelämna resultat från för små grupper; en antalsgräns garanterar inte anonymitet.

## Kör lokalt

Öppna `index.html` i en modern webbläsare. Ingen installation eller byggprocess behövs. Du kan också köra `python3 -m http.server 8000` från projektmappen och öppna <http://localhost:8000>. Webbplatsen kan publiceras på en statisk webbserver, exempelvis GitHub Pages.

## Egna mallar

Välj **Ny mall** för att börja från början, eller **Duplicera** i en befintlig mall. Fält skrivs inom dubbla klamrar:

```text
Granska försäljningen för {{rapportperiod}}: {{försäljningsdata}}
Visa skillnaden mot mål, hur du räknat och vad vi behöver kontrollera i kassan.
```

Fältnamn börjar med en bokstav. Å, ä och ö fungerar, liksom siffror, bindestreck och understreck efter första bokstaven. Exempelvis visas `{{minsta_gruppstorlek}}` som **Minsta gruppstorlek**. Underlag som `{{försäljningsdata}}` får flera rader så att en tabell kan klistras in. I egna mallar behåller tomma fält sina klamrar; i inbyggda mallar står det i stället ”se underlaget”. Egna mallar och tidigare importerade texter ändras inte automatiskt.

Äldre egna mallar med GitHub-specifika kommandon, exempelvis `@workspace` eller `/tests`, behålls men får en förklaring om att kommandona inte hör till Microsoft Copilot Chat. Ersätt dem med vanliga instruktioner innan användning.

## Import och export

**Exportera** laddar ned dina egna mallar som `butiksindex-mallar.json`. **Importera** accepterar tidigare exportfiler, en lista med mallar eller en fil enligt exemplet. JSON-nycklarna är oförändrade för att bevara kompatibiliteten.

```json
{
  "version": 1,
  "templates": [
    {
      "title": "Helgens försäljning",
      "category": "Försäljning",
      "description": "Följ upp fredag till söndag.",
      "tags": ["helg", "försäljning"],
      "tip": "Använd jämförbara handelsdagar.",
      "body": "Sammanfatta helgens utfall: {{försäljningsdata}}. Ange vad som saknas."
    }
  ]
}
```

`title` och `body` är obligatoriska. Ogiltiga poster hoppas över. En mall som saknar id eller vars id redan används får ett nytt id; befintliga mallar skrivs inte över.

## Uppgifter och integritet

Verktyget skickar inte fältinnehåll till någon server. Fältvärden finns bara i flikens minne och töms när sidan laddas om. **Rensa fält** tömmer endast den öppna mallens fält. När du kopierar hamnar texten i urklipp. När du sedan klistrar in den i en extern chatt gäller organisationens regler och tjänstens villkor.

Egna mallar, favoriter, användningshistorik, tema och sortering sparas i `localStorage` under nyckeln `copilot-prompt-dashboard:v1`. **Text i en egen mall sparas och exporteras.** Spara därför instruktioner och fältnamn, aldrig verkliga personaluppgifter eller enkätsvar. Avidentifiera före inmatning. Verktyget anonymiserar inte uppgifterna och kontrollerar inte gruppgränser automatiskt.

Välj **Rensa data** för att ta bort egna mallar, favoriter och användningshistorik från webbläsaren. Bekräftelse krävs; egna mallar kan inte återställas efter rensning, så exportera dem först vid behov. Om webbläsaren blockerar lagring eller rensning visas ett felmeddelande. Värden du fyller i är isolerade per mall och försvinner när fliken laddas om.

## Projektstruktur

```text
index.html          Sidstruktur och dialogrutor
css/styles.css      Formgivning, teman och responsiv layout
js/lib.js           Fält, sökning, sortering, statistik och import
js/templates.js     Inbyggda mallar och gemensamma kategoriinstruktioner
js/app.js           Gränssnitt, händelser och lokal lagring
tests/lib.test.js   Enhetstester
tests/browser.html  Browserbaserade gränssnitts- och tillgänglighetskontroller
tests/browser.test.js Kör browserkontrollerna med Chromium och Node
```

Behåll mallarnas id vid översättning så att favoriter och användningshistorik fortsätter att fungera. Nya inbyggda mallar behöver ett unikt id, en kategori med tillhörande instruktioner och en malltext. Fälthjälp hör hemma i `FIELD_HINTS` i `js/app.js`.

## Testa

Kör enhetstesterna med Node 18 eller senare. Inga paket behöver installeras:

```sh
node --test tests/*.test.js
```

## Webbläsarstöd

Avsett för aktuella versioner av Chrome, Edge, Firefox och Safari. Gränssnittet använder `<dialog>`, `:has()` och `color-mix()`, har ljust och mörkt tema och tar hänsyn till minskad rörelse.

Browserkontrollerna provar dialoger, tangentbordsgenvägar, import/export, urklipp, sparad data, kontrast och mobil layout. De körs automatiskt med Chromium om det finns installerat; ange `CHROMIUM_BIN` om webbläsaren ligger på en annan plats. Du kan också öppna `/tests/browser.html` via den lokala webbservern i var och en av de webbläsare som stöds:

```sh
CHROMIUM_BIN=/sökväg/till/chromium node --test tests/browser.test.js
```
