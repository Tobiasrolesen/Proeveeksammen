import * as ticketRepository from "../repositories/TicketRepository.js";

//Servicen kender ikke MongoDB - den spørger bare repositoriet
export async function getAllTickets() {
    return ticketRepository.findAll();
}
