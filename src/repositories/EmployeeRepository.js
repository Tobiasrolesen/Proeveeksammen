import { ObjectId } from "mongodb";
import { db } from "./Database.js";

//Repositoriet er det eneste sted vi taler med employees-collectionen
export async function findAll() {
    return db.collection("employees").find().toArray();
}

//Finder én medarbejder ud fra id. Returnerer null hvis den ikke findes
export async function findById(id) {
    return db.collection("employees").findOne({ _id: new ObjectId(id) });
}
