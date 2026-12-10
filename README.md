# Proeveeksammen
SupportDesk – prøveeksamen 3. semester (Programmering 2 og Teknologi 2).
Et system til håndtering af IT-supportsager, hvor kun én medarbejder kan overtage en sag ad gangen.

## Installation og start
**Krav:** [Node.js](https://nodejs.org/) og MongoDB kørende lokalt på `mongodb://localhost:27017`.
```bash
git clone https://github.com/Tobiasrolesen/Proeveeksammen.git
cd Proeveeksammen
npm install
npm start
```
Serveren starter på **http://localhost:3000**. Porten kan ændres med miljøvariablen `PORT`.
Databasen hedder `supportdesk` og har tre collections: `tickets`, `employees` og `assignments`.

## API-endpoints
| Metode | Endpoint | Beskrivelse | Statuskoder |
|---|---|---|---|
| GET | `/api/tickets` | Hent alle supportsager med status og ansvarlig | 200 |
| GET | `/api/employees` | Hent alle medarbejdere | 200 |

Hver sag identificeres entydigt med MongoDB's `_id`. `assignedTo` er medarbejderens `_id`, eller `null` hvis sagen er ledig.
Alle fejl returneres som JSON, fx `{ "error": "Sagen findes ikke" }`.

## Test
```bash
npm test
```
`tests/api.test.js` indeholder product owners to accepttests (TDD). Testene bruger databasen `supportdesk`, som skal indeholde mindst tre sager.

## Arkitektur

### Spørgsmål før arkitekturvalg

*Hvor skal HTTP-requests håndteres?*

Routes bestemmer, hvor requesten skal hen, og controlleren håndterer, hvad der skal ske med den. Det er altså i controlleren, vi arbejder direkte med HTTP.

*Hvor skal data gemmes?*

Data gemmes i MongoDB. Så eksisterer sager og overtagelser stadig, når serveren genstartes.

*Hvordan er lagene delt op?*

| Lag | Ansvar |
|---|---|
| **Routes** | Hvilken URL går til hvilken controller |
| **Middleware** | Afviser ugyldige data med 400, før controlleren kaldes |
| **Controller** | Læser `req` og sender `res` med den rigtige statuskode |
| **Service** | Forretningsregler, fx "kun den ansvarlige må ændre status" |
| **Model** | Hvordan data ser ud, og hvad der er gyldigt |
| **Repository** | Det eneste lag, der taler med MongoDB |

Afvigelse fra Star-Wars-Web: Der lavede servicen selv fil-I/O. Nu hvor vi har en database, er det delt op i service og repository. Hvis vi skiftede MongoDB ud, skulle kun repositories ændres.

*Hvor skal valideringen placeres?*

Valideringen sker i middleware, før requesten når controlleren. Ugyldige data bliver afvist med 400, før vi rører databasen.

*Hvad er fordelen ved min valgte arkitektur?*

Modulerne er opdelt efter ansvar, så de er nemme at teste og forklare, og al validering sker ét sted.

*Hvilke ulemper har den?*

Der er mange filer til et lille projekt, og en ny funktion kræver ændringer i flere filer.

## Mermaid Diagram

```mermaid
flowchart TD
    A["Frontend (public/) / Postman"] -->|HTTP request| B["app.js<br/>express.json() + Logger.js"]
    B -->|"/api/..."| C["Routes"]
    C --> V["Validerings-middleware"]
    V -->|gyldig| D["Controllers"]
    V -->|ugyldig| X["400 Bad Request"]
    D --> E["Services"]
    E --> F["Models"]
    E --> R["Repositories"]
    R --> G[("MongoDB<br/>supportdesk")]
    D -->|JSON response| A
    D -.->|fejl| H["ErrorHandlers.js"]
```
