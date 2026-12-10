import { test, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

//Product owners accepttests (TDD) - de forventede resultater må ikke ændres

test('GET /api/tickets viser mindst tre tickets', async () => {
    const response = await request(app).get('/api/tickets');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThanOrEqual(3);
});

test('POST /api/assignments afviser overtagelse med manglende oplysninger', async () => {
    const response = await request(app).post('/api/assignments').send({ ticketId: 'test-id' }); //employeeId mangler
    expect(response.status).toBe(400);
    expect(response.body.error).toBeTruthy();
});
