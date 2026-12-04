# Butiksindex

**Butiksindex** är en arbetsbok för butikschefer som använder **GitHub Copilot Free**. Här samlar du underlag, fyller i en mall och kopierar en färdig instruktion till Copilot Chat. Börja med **Följ upp gårdagens försäljning** för att jämföra dagskassan med målet.

Verktyget skapar instruktioner. Det utför inte analysen, publicerar inte scheman och är inte anslutet till butikens kassa-, personal- eller kalkylsystem. Svaret visas i din separata chatt med Copilot. Den svartvita, redaktionella formen är inspirerad av Weekday; Butiksindex är en fristående tjänst utan officiell koppling till Weekday.

![Butiksindex med sökning, kategorier och mallkort](docs/screenshot.png)

## Använd biblioteket

1. Öppna en mall. Klistra in ett hanterbart utdrag med kolumnrubriker eller fyll i de korta fälten.
2. Granska texten i **Förhandsvisning**. Tomma fält är markerade. Fält med samma namn delar värde inom fliken, så kontrollera period och underlag varje gång.
3. Välj **Kopiera instruktion** eller tryck `Ctrl`/`⌘` + `Enter`. Klistra in instruktionen i Copilot Chat. Inga betalda modeller, uppladdningar eller integrationer krävs. Användningsgränser följer ditt Copilot-konto.
4. Kontrollera alltid svaret mot butikens underlag. Det är en chef, inte modellen, som godkänner ett schema.

Sök i titlar, sökord, beskrivningar och instruktioner. Tryck `/` för att komma till sökrutan. Filtrera efter kategori eller välj **Favoriter**, **Senast använda** eller **Mina mallar**. På mobil öppnar du **Filtrera biblioteket**. Under **Din användning** visas statistik för den här webbläsaren.

## Arbetsområden

Biblioteket innehåller 24 svenska mallar, åtta per arbetsområde. Varje kopierad instruktion ber Copilot att svara på svenska.

| Område | Exempel på frågor |
| --- | --- |
| Försäljning | Hur gick gårdagen mot mål? Vilka varugrupper bidrog mest? När är det rusning? Vad visar kampanjen? |
| Bemanning | Vilka roller saknar täckning? När kan personalen ta rast? Ryms ett föreslaget passbyte inom arbetstidsreglerna? |
| Medarbetarenkäter | Vilka teman återkommer? Går två mätningar att jämföra? Vad kan teamet följa upp inom 30 dagar? |

Ange period, valuta, definitioner och jämförelsetal för försäljning. För scheman behövs personalkoder, roller, tillgänglighet, minsta bemanning och butikens bindande regler för arbetstid och vila. För enkäter behövs bland annat frågor, skalor, antal tillfrågade och svarande samt organisationens minsta redovisningsgrupp. Utelämna resultat från för små grupper; en antalsgräns garanterar inte anonymitet.

## Kör lokalt

Öppna `index.html` i en modern webbläsare. Ingen installation eller byggprocess behövs. Du kan också köra `python3 -m http.server 8000` från projektmappen och öppna <http://localhost:8000>. Webbplatsen kan publiceras på en statisk webbserver, exempelvis GitHub Pages.

## Egna mallar

Välj **Ny mall** för att börja från början, eller **Duplicera** i en befintlig mall. Fält skrivs inom dubbla klamrar:

```text
Granska försäljningen för {{rapportperiod}}: {{försäljningsdata}}
Visa skillnaden mot mål, hur du räknat och vad vi behöver kontrollera i kassan.
```

Fältnamn börjar med en bokstav. Å, ä och ö fungerar, liksom siffror, bindestreck och understreck efter första bokstaven. Exempelvis visas `{{minsta_gruppstorlek}}` som **Minsta gruppstorlek**. Underlag som `{{försäljningsdata}}` får flera rader så att en tabell kan klistras in. Tomma fält behåller sina klamrar i den kopierade texten. Egna mallar och tidigare importerade texter översätts inte automatiskt.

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

Verktyget skickar inte fältinnehåll till någon server. Fältvärden finns bara i flikens minne och töms när sidan laddas om. **Rensa fält** tömmer den öppna mallens fält, även där samma fält används i andra mallar. När du kopierar hamnar texten i urklipp. När du sedan klistrar in den i en extern chatt gäller organisationens regler och tjänstens villkor.

Egna mallar, favoriter, användningshistorik, tema och sortering sparas i `localStorage` under nyckeln `copilot-prompt-dashboard:v1`. **Text i en egen mall sparas och exporteras.** Spara därför instruktioner och fältnamn, aldrig verkliga personaluppgifter eller enkätsvar. Avidentifiera före inmatning. Verktyget anonymiserar inte uppgifterna och kontrollerar inte gruppgränser automatiskt.

## Projektstruktur

```text
index.html          Sidstruktur och dialogrutor
css/styles.css      Formgivning, teman och responsiv layout
js/lib.js           Fält, sökning, sortering, statistik och import
js/templates.js     Inbyggda mallar och gemensamma kategoriinstruktioner
js/app.js           Gränssnitt, händelser och lokal lagring
tests/lib.test.js   Enhetstester
```

Behåll mallarnas id vid översättning så att favoriter och användningshistorik fortsätter att fungera. Nya inbyggda mallar behöver ett unikt id, en kategori med tillhörande instruktioner och en malltext. Fälthjälp hör hemma i `FIELD_HINTS` i `js/app.js`.

## Testa

Kör testerna med Node 18 eller senare. Inga paket behöver installeras:

```sh
node --test tests/
```

## Webbläsarstöd

Avsett för aktuella versioner av Chrome, Edge, Firefox och Safari. Gränssnittet använder `<dialog>`, `:has()` och `color-mix()`, har ljust och mörkt tema och tar hänsyn till minskad rörelse.
