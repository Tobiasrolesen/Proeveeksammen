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
