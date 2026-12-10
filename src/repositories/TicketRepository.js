import { db } from "./Database.js";

//Repositoriet er det eneste sted vi taler med tickets-collectionen
//find() uden filter giver alle sager, toArray() laver resultatet om til et array
export async function findAll() {
    return db.collection("tickets").find().toArray();
}
