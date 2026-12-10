import mongoose from "mongoose";

//Sikrer at :id i URL'en er et gyldigt MongoDB-id (samme idé som ValidateId i Star Wars)
function validateId(req, res, next) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: "Id har et ugyldigt format" });
    }
    //Vi hænger hvis vi ikke kalder next
    next();
}

export default validateId;
