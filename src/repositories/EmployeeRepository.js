import { db } from "./Database.js";

//Repositoriet er det eneste sted vi taler med employees-collectionen
export async function findAll() {
    return db.collection("employees").find().toArray();
}
