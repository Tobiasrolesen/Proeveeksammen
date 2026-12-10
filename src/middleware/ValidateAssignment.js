//Validerer direkte fra modellen, ligesom ValidateCharacter i Star Wars
import { validateAssignmentData } from "../models/Assignment.js";

//Route-middleware: afviser ugyldige data med 400, før controlleren og databasen bliver rørt
function validateAssignment(req, res, next) {
    const error = validateAssignmentData(req.body);
    if (error) {
        return res.status(400).json({ error: error });
    }
    next();
}

export default validateAssignment;
