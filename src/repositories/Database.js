import { MongoClient } from "mongodb";

//Én fælles forbindelse som alle repositories deler. Driveren forbinder automatisk ved første forespørgsel
const client = new MongoClient("mongodb://localhost:27017");
export const db = client.db("supportdesk");
