import * as ticketService from "../services/TicketService.js";

//Express 5 sender automatisk fejl fra async funktioner videre til errorHandler
export async function getAllTickets(req, res) {
    const tickets = await ticketService.getAllTickets();
    res.status(200).json(tickets);
}

//id kommer fra URL'en (req.params), status og employeeId fra body (req.body)
export async function changeStatus(req, res) {
    const ticket = await ticketService.changeStatus(req.params.id, req.body.employeeId, req.body.status);
    res.status(200).json(ticket);
}
