import express from "express";
import * as ticketController from "../controllers/TicketController.js";
import validateId from "../middleware/ValidateId.js";
import validateStatus from "../middleware/ValidateStatus.js";
const router = express.Router();

//Routeren sidder på /api/tickets, derfor betyder / faktisk /api/tickets
router.get("/", ticketController.getAllTickets);

//PATCH fordi vi kun ændrer ét felt på sagen, ikke hele sagen (det ville være PUT)
//Tjek id før body - afvis før serveren behøver arbejde
router.patch("/:id/status", validateId, validateStatus, ticketController.changeStatus);

export default router;
