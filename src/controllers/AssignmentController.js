import * as assignmentService from "../services/AssignmentService.js";

export async function createAssignment(req, res) {
    const { ticketId, employeeId } = req.body;
    //Kaster servicen en fejl (404/409), fanger errorHandler den
    const assignment = await assignmentService.assignTicket(ticketId, employeeId);
    //201 Created - en ny overtagelse er oprettet
    res.status(201).json(assignment);
}

export async function getAllAssignments(req, res) {
    const assignments = await assignmentService.getAllAssignments();
    res.status(200).json(assignments);
}
