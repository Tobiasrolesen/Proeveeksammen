import express from "express";
import * as assignmentController from "../controllers/AssignmentController.js";
import validateAssignment from "../middleware/ValidateAssignment.js";
const router = express.Router();

//Routeren sidder på /api/assignments
//Validering kører før controlleren, så ugyldige data aldrig når databasen
router.post("/", validateAssignment, assignmentController.createAssignment);
router.get("/", assignmentController.getAllAssignments);

export default router;
