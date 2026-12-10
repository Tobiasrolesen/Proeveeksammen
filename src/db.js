import { MongoClient } from "mongodb";

//Miljøvariabler gør det muligt at skifte database uden at ændre koden
const MONGO_URL = process.env.MONGO_URL || "mongodb://localhost:27017";
const DB_NAME = process.env.DB_NAME || "supportdesk";

const client = new MongoClient(MONGO_URL);
let db = null;

//Forbinder første gang den kaldes, derefter genbruges forbindelsen
export async function getDb() {
    if (!db) {
        await client.connect();
        db = client.db(DB_NAME);
    }
    return db;
}
