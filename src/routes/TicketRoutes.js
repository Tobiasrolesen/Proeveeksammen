import express from "express";
import * as ticketController from "../controllers/TicketController.js";
const router = express.Router();

//Routeren sidder på /api/tickets, derfor betyder / faktisk /api/tickets
router.get("/", ticketController.getAllTickets);

export default router;
