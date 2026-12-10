import mongoose from "mongoose";

//En overtagelse kobler en medarbejder til en sag - det er loggen fra krav 2
const assignmentSchema = new mongoose.Schema({
    ticketId: { type: mongoose.Schema.Types.ObjectId, ref: "Ticket", required: true },
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
    createdAt: { type: Date, default: Date.now }
});

//Mongoose laver "Assignment" om til collectionen "assignments"
export const Assignment = mongoose.model("Assignment", assignmentSchema);

//Valideringen bruges af middleware, så vi afviser med 400 FØR vi rører databasen
//Returnerer en fejlbesked eller null
export function validateAssignmentData(data) {
    const { ticketId, employeeId } = data || {};
    if (!ticketId || !employeeId) {
        return "ticketId og employeeId skal udfyldes";
    }
    //MongoDB-id'er har et fast format - alt andet kan aldrig findes i databasen
    if (!mongoose.isValidObjectId(ticketId) || !mongoose.isValidObjectId(employeeId)) {
        return "ticketId eller employeeId har et ugyldigt format";
    }
    return null;
}
