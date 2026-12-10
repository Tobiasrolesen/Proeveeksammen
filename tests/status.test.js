import { test, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { Ticket } from '../src/models/Ticket.js';
import { Assignment } from '../src/models/Assignment.js';

//Faste id'er fra vores testdata i databasen
const ticketId = "6b1a62fc1e35563b88218883";   //Netværket virker ikke
const idaId = "6b1a62fc1e35563b88218880";
const noahId = "6b1a62fc1e35563b88218881";

//Før hver test: alle sager ledige og åbne, og Ida overtager sagen, så hun er ansvarlig
beforeEach(async () => {
    await Ticket.updateMany({}, { assignedTo: null, status: "open" });
    await Assignment.deleteMany({});
    await request(app).post('/api/assignments').send({ ticketId: ticketId, employeeId: idaId });
});

test('PATCH /api/tickets/:id/status ændrer status til under behandling', async () => {
    const response = await request(app).patch(`/api/tickets/${ticketId}/status`).send({ status: "in_progress", employeeId: idaId });
    expect(response.status).toBe(200);
    expect(response.body.status).toBe("in_progress");
});

test('PATCH /api/tickets/:id/status afslutter en sag', async () => {
    await request(app).patch(`/api/tickets/${ticketId}/status`).send({ status: "in_progress", employeeId: idaId });
    const response = await request(app).patch(`/api/tickets/${ticketId}/status`).send({ status: "closed", employeeId: idaId });
    expect(response.status).toBe(200);
    expect(response.body.status).toBe("closed");
});

test('GET /api/tickets viser en afsluttet sag som closed', async () => {
    await request(app).patch(`/api/tickets/${ticketId}/status`).send({ status: "in_progress", employeeId: idaId });
    await request(app).patch(`/api/tickets/${ticketId}/status`).send({ status: "closed", employeeId: idaId });
    const response = await request(app).get('/api/tickets');
    expect(response.status).toBe(200);
    expect(response.body[0].status).toBe("closed");
});

test('PATCH /api/tickets/:id/status afviser en medarbejder der ikke er ansvarlig', async () => {
    const response = await request(app).patch(`/api/tickets/${ticketId}/status`).send({ status: "in_progress", employeeId: noahId });
    expect(response.status).toBe(403);
    expect(response.body.error).toBe("Kun den ansvarlige medarbejder kan ændre status");
});

test('PATCH /api/tickets/:id/status afviser et ugyldigt statusskift', async () => {
    const response = await request(app).patch(`/api/tickets/${ticketId}/status`).send({ status: "closed", employeeId: idaId });
    expect(response.status).toBe(409);
    expect(response.body.error).toBe("Ugyldigt statusskift fra open til closed");
});

test('PATCH /api/tickets/:id/status afviser en sag der ikke findes', async () => {
    const response = await request(app).patch('/api/tickets/aaaaaaaaaaaaaaaaaaaaaaaa/status').send({ status: "in_progress", employeeId: idaId });
    expect(response.status).toBe(404);
    expect(response.body.error).toBe("Sagen findes ikke");
});

test('PATCH /api/tickets/:id/status afviser en ugyldig status', async () => {
    const response = await request(app).patch(`/api/tickets/${ticketId}/status`).send({ status: "lukket", employeeId: idaId });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe("status skal være open, in_progress eller closed");
});
