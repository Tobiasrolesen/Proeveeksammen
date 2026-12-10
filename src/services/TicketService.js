import * as ticketRepository from "../repositories/TicketRepository.js";
import { NEXT_STATUS } from "../models/Ticket.js";
import { httpError } from "../utils/httpError.js";

//Servicen kender ikke MongoDB - den spørger bare repositoriet
export async function getAllTickets() {
    return ticketRepository.findAll();
}

//Skifter status på en sag. Forretningsreglerne for krav 4 ligger her
export async function changeStatus(ticketId, employeeId, newStatus) {
    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) {
        throw httpError(404, "Sagen findes ikke");
    }
    //assignedTo er et ObjectId, så vi laver det om til tekst før vi sammenligner
    if (String(ticket.assignedTo) !== employeeId) {
        throw httpError(403, "Kun den ansvarlige medarbejder kan ændre status");
    }
    //Status må kun gå ét skridt frem: open → in_progress → closed
    if (NEXT_STATUS[ticket.status] !== newStatus) {
        throw httpError(409, `Ugyldigt statusskift fra ${ticket.status} til ${newStatus}`);
    }
    //Atomisk opdatering - fejler hvis sagen er blevet ændret siden vi hentede den
    const updated = await ticketRepository.updateStatus(ticketId, employeeId, ticket.status, newStatus);
    if (!updated) {
        throw httpError(409, "Sagen er blevet ændret imens - prøv igen");
    }
    return ticketRepository.findById(ticketId);
}
