import { test, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { Ticket } from '../src/models/Ticket.js';
import { Assignment } from '../src/models/Assignment.js';

//Faste id'er fra vores testdata i databasen
const ticketId = "6b1a62fc1e35563b88218883";   //Netværket virker ikke
const idaId = "6b1a62fc1e35563b88218880";
const noahId = "6b1a62fc1e35563b88218881";

//Før hver test gøres alle sager ledige igen, så testene ikke påvirker hinanden
beforeEach(async () => {
    await Ticket.updateMany({}, { assignedTo: null, status: "open" });
    await Assignment.deleteMany({});
});

test('GET /api/tickets returnerer sager med status', async () => {
    const response = await request(app).get('/api/tickets');
    expect(response.status).toBe(200);
    expect(response.body[0].status).toBe("open");
});

test('POST /api/assignments overtager en ledig sag', async () => {
    const response = await request(app).post('/api/assignments').send({ ticketId: ticketId, employeeId: idaId });
    expect(response.status).toBe(201);
    expect(response.body.employeeId).toBe(idaId);
});

test('POST /api/assignments afviser en sag der allerede er overtaget', async () => {
    await request(app).post('/api/assignments').send({ ticketId: ticketId, employeeId: idaId });
    const response = await request(app).post('/api/assignments').send({ ticketId: ticketId, employeeId: noahId });
    expect(response.status).toBe(409);
    expect(response.body.error).toBe("Sagen er allerede overtaget af en anden medarbejder");
});

test('POST /api/assignments to samtidige overtagelser giver kun én ansvarlig', async () => {
    const [ida, noah] = await Promise.all([
        request(app).post('/api/assignments').send({ ticketId: ticketId, employeeId: idaId }),
        request(app).post('/api/assignments').send({ ticketId: ticketId, employeeId: noahId })
    ]);
    expect([ida.status, noah.status]).toContain(201);
    expect([ida.status, noah.status]).toContain(409);
});

test('POST /api/assignments afviser en sag der ikke findes', async () => {
    const response = await request(app).post('/api/assignments').send({ ticketId: "aaaaaaaaaaaaaaaaaaaaaaaa", employeeId: idaId });
    expect(response.status).toBe(404);
    expect(response.body.error).toBe("Sagen findes ikke");
});

test('POST /api/assignments afviser et ugyldigt id', async () => {
    const response = await request(app).post('/api/assignments').send({ ticketId: "abc", employeeId: idaId });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe("ticketId eller employeeId har et ugyldigt format");
});
