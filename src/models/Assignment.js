import { ObjectId } from "mongodb";

//Tjekker at en overtagelse har gyldige oplysninger. Returnerer en fejlbesked eller null
export function validateAssignmentData(data) {
    const { ticketId, employeeId } = data || {};
    if (!ticketId || !employeeId) {
        return "ticketId og employeeId skal udfyldes";
    }
    //MongoDB-id'er er 24 tegn hex - alt andet kan aldrig findes i databasen
    if (!ObjectId.isValid(ticketId) || !ObjectId.isValid(employeeId)) {
        return "ticketId eller employeeId har et ugyldigt format";
    }
    return null;
}
