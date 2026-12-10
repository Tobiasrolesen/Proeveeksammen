import express from "express";
import * as employeeController from "../controllers/EmployeeController.js";
const router = express.Router();

//Routeren sidder på /api/employees
router.get("/", employeeController.getAllEmployees);

export default router;
