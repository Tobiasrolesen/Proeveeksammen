import mongoose from "mongoose";

//De tilladte statusser for en sag - bruges både i schemaet og senere til statusskift
export const STATUSES = ["open", "in_progress", "closed"];

//Schemaet beskriver hvordan en sag ser ud i databasen
const ticketSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, enum: STATUSES, default: "open" },
    //ref fortæller at id'et peger på en medarbejder. null = sagen er ledig
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", default: null }
});

//Mongoose laver "Ticket" om til collectionen "tickets"
export const Ticket = mongoose.model("Ticket", ticketSchema);

//Hvilken status en sag må gå videre til. closed har ingen næste - sagen er afsluttet
export const NEXT_STATUS = { open: "in_progress", in_progress: "closed" };

//Tjekker data til et statusskift. Returnerer en fejlbesked eller null
export function validateStatusData(data) {
    const { status, employeeId } = data || {};
    if (!status || !employeeId) {
        return "status og employeeId skal udfyldes";
    }
    if (!STATUSES.includes(status)) {
        return "status skal være open, in_progress eller closed";
    }
    if (!mongoose.isValidObjectId(employeeId)) {
        return "employeeId har et ugyldigt format";
    }
    return null;
}
