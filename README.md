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
| POST | `/api/assignments` | Overtag en sag (JSON-body: `ticketId`, `employeeId`) | 201, 400, 404, 409 (allerede overtaget) |
| GET | `/api/assignments` | Hent alle registrerede overtagelser | 200 |
| PATCH | `/api/tickets/:id/status` | Skift status (JSON-body: `status`, `employeeId`) | 200, 400, 403 (ikke ansvarlig), 404, 409 (ugyldigt skift) |

## Status og sagsforløb (krav 4)
En sag går kun ét skridt frem ad gangen: `open` → `in_progress` → `closed`. Reglerne ligger i `TicketService.changeStatus()`:
- Kun den ansvarlige medarbejder må ændre status (ellers 403).
- Spring over eller tilbage afvises (409), fx `open` → `closed`.
- Selve opdateringen er atomisk ligesom overtagelsen: filteret kræver, at medarbejderen stadig er ansvarlig, og at sagen stadig har den forventede status.

I frontenden får den ansvarlige knapperne "Start behandling" og "Afslut". En afsluttet sag vises grå og har ingen knapper.

## Datamodel (Mongoose-schemaer)
Schemaerne ligger i `src/models/`. Mongoose laver modelnavnet om til en collection i flertal (`Ticket` → `tickets`).

| Model | Felter |
|---|---|
| `Ticket` | `title` (påkrævet), `description` (påkrævet), `status` (`open` / `in_progress` / `closed`, standard `open`), `assignedTo` (ref → Employee, `null` = ledig) |
| `Employee` | `name` (påkrævet) |
| `Assignment` | `ticketId` (ref → Ticket), `employeeId` (ref → Employee), `createdAt` |

MongoDB er i sig selv schemaløs. Mongoose tilføjer schemaer, så datastrukturen er beskrevet ét sted. Request-data valideres desuden i middleware (`validateAssignmentData`), så ugyldige requests afvises med 400, før vi rører databasen.

## Samtidighed (krav 3)
Overtagelsen sker i `TicketRepository.assignIfFree()` med én atomisk `updateOne`:
```js
updateOne({ _id: ticketId, assignedTo: null, status: "open" }, { $set: { assignedTo: employeeId } })
```
Tjekket "er sagen ledig?" ligger i selve filteret. MongoDB opdaterer ét dokument atomisk, så hvis to medarbejdere sender samtidigt, kan kun den første matche filteret. Den anden får `modifiedCount: 0` og dermed `409 Conflict`.

Hvis vi i stedet først hentede sagen og så tjekkede `assignedTo === null` i JavaScript, kunne begge requests nå at læse "ledig", før nogen af dem skrev - præcis fejlen fra casen.

Demonstration (serveren skal køre):
```bash
node scripts/concurrency.js
```
Forventet: én får `201`, den anden får `409 "Sagen er allerede overtaget af en anden medarbejder"`.

**Kendt begrænsning:** Opdateringen af sagen og indsættelsen i `assignments` er to operationer. Fejler den anden, er sagen tildelt uden at være logget. Det kunne løses med en MongoDB-transaktion, men det kræver et replica set.

Hver sag identificeres entydigt med MongoDB's `_id`. `assignedTo` er medarbejderens `_id`, eller `null` hvis sagen er ledig.
Alle fejl returneres som JSON, fx `{ "error": "Sagen findes ikke" }`.

## Test
```bash
npm test
```
`tests/api.test.js` indeholder product owners to accepttests (TDD). Testene bruger databasen `supportdesk`, som skal indeholde mindst tre sager.

`tests/assignment.test.js` tester overtagelser: ledig sag (201), allerede overtaget (409), to samtidige overtagelser (kun én 201), sag findes ikke (404) og ugyldigt id (400). `beforeEach` gør alle sager ledige før hver test. Testene bruger faste id'er fra testdataene i databasen.

`tests/status.test.js` tester statusskift: under behandling (200), afslut (200), afsluttet sag vises som `closed`, ikke ansvarlig (403), ugyldigt skift (409), sag findes ikke (404) og ugyldig status (400).

`npm test` kører testfilerne én ad gangen (`--no-file-parallelism`), fordi de deler samme database.

### Postman
`SupportDesk API.postman_collection.json` kan importeres i Postman eller køres med Postman CLI (serveren skal køre):
```bash
postman collection run "SupportDesk API.postman_collection.json"
```
De første requests gemmer id'er i collection-variabler (`ticketId`, `idaId`, `noahId`), som POST-requests bruger. Kræver mindst én ledig sag. Porten kan ændres med `--env-var "baseUrl=http://localhost:3999"`.

### Nulstil data
Testene ændrer data. Nulstil alle sager til ledige og åbne i mongosh:
```js
use supportdesk
db.tickets.updateMany({}, { $set: { assignedTo: null, status: "open" } }); db.assignments.deleteMany({})
```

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
