import * as ticketRepository from "../repositories/TicketRepository.js";
import * as employeeRepository from "../repositories/EmployeeRepository.js";
import * as assignmentRepository from "../repositories/AssignmentRepository.js";

//Laver en fejl med statuskode, som errorHandler kan sende videre (samme mønster som buildCharacter)
function httpError(status, message) {
    const err = new Error(message);
    err.status = status;
    err.expose = true;
    return err;
}

export async function assignTicket(ticketId, employeeId) {
    //Tjek først at både medarbejder og sag findes (404)
    const employee = await employeeRepository.findById(employeeId);
    if (!employee) {
        throw httpError(404, "Medarbejderen findes ikke");
    }
    const ticket = await ticketRepository.findById(ticketId);
    if (!ticket) {
        throw httpError(404, "Sagen findes ikke");
    }

    //Den atomiske overtagelse. Fejler den, har en anden allerede sagen (409 Conflict)
    const assigned = await ticketRepository.assignIfFree(ticketId, employeeId);
    if (!assigned) {
        throw httpError(409, "Sagen er allerede overtaget af en anden medarbejder");
    }

    //Registrerer den gennemførte overtagelse (krav 2). Mongoose laver selv id'erne om til ObjectId
    //og sætter createdAt ud fra schemaets default
    return assignmentRepository.insert({ ticketId: ticketId, employeeId: employeeId });
}

export async function getAllAssignments() {
    return assignmentRepository.findAll();
}
