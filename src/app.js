import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import logger from "./middleware/Logger.js";
import { notFound, errorHandler } from "./middleware/ErrorHandlers.js";
import ticketRoutes from "./routes/TicketRoutes.js";
import employeeRoutes from "./routes/EmployeeRoutes.js";

//__dirname findes ikke i ES modules, så vi laver den selv
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

//Registrering af middleware - rækkefølgen betyder noget
app.use(express.json());
app.use(logger);
app.use(express.static(path.join(__dirname, "..", "public")));

//Fortæller hvor vi monterer routerne
app.use("/api/tickets", ticketRoutes);
app.use("/api/employees", employeeRoutes);

//Til sidst: 404 hvis ingen route matcher, og central fejlhåndtering
app.use(notFound);
app.use(errorHandler);

//Vi eksporterer app uden app.listen, så tests kan importere den uden at starte serveren
export default app;
