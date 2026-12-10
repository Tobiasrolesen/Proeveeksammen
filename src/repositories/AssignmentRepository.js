import { db } from "./Database.js";

//Gemmer en gennemført overtagelse og returnerer den med sit nye _id
export async function insert(assignment) {
    const result = await db.collection("assignments").insertOne(assignment);
    return { _id: result.insertedId, ...assignment };
}

//Henter alle registrerede overtagelser
export async function findAll() {
    return db.collection("assignments").find().toArray();
}
