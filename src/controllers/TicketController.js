import * as ticketService from "../services/TicketService.js";

//Express 5 sender automatisk fejl fra async funktioner videre til errorHandler
export async function getAllTickets(req, res) {
    const tickets = await ticketService.getAllTickets();
    res.status(200).json(tickets);
}
