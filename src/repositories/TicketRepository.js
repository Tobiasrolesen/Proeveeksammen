import "./Database.js";
import { Ticket } from "../models/Ticket.js";

//Repositoriet er det eneste sted vi taler med databasen om sager
//find() uden filter giver alle sager
export async function findAll() {
    return Ticket.find();
}

//Finder én sag ud fra id. Returnerer null hvis den ikke findes
export async function findById(id) {
    return Ticket.findById(id);
}

//SAMTIDIGHED: Filteret kræver at sagen stadig er ledig og åben.
//MongoDB udfører find + opdatering som en atomisk operation på dokumentet,
//så hvis Ida og Noah kommer samtidigt, kan kun den ene matche filteret.
//Returnerer true hvis vi fik sagen, false hvis en anden nåede det først
export async function assignIfFree(ticketId, employeeId) {
    const result = await Ticket.updateOne(
        { _id: ticketId, assignedTo: null, status: "open" },
        { assignedTo: employeeId }
    );
    return result.modifiedCount === 1;
}

//Skifter status atomisk. Filteret kræver at medarbejderen stadig er ansvarlig
//og at sagen stadig har den status vi forventer - ellers sker der intet
export async function updateStatus(ticketId, employeeId, fromStatus, toStatus) {
    const result = await Ticket.updateOne(
        { _id: ticketId, assignedTo: employeeId, status: fromStatus },
        { status: toStatus }
    );
    return result.modifiedCount === 1;
}
