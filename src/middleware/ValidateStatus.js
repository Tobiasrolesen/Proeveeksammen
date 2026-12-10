//Validerer direkte fra modellen, ligesom ValidateAssignment
import { validateStatusData } from "../models/Ticket.js";

//Afviser ugyldige statusskift med 400, før controlleren kaldes
function validateStatus(req, res, next) {
    const error = validateStatusData(req.body);
    if (error) {
        return res.status(400).json({ error: error });
    }
    next();
}

export default validateStatus;
