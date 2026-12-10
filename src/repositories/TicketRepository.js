import { ObjectId } from "mongodb";
import { db } from "./Database.js";

//Repositoriet er det eneste sted vi taler med tickets-collectionen
//find() uden filter giver alle sager, toArray() laver resultatet om til et array
export async function findAll() {
    return db.collection("tickets").find().toArray();
}

//Finder én sag ud fra id. Returnerer null hvis den ikke findes
export async function findById(id) {
    return db.collection("tickets").findOne({ _id: new ObjectId(id) });
}

//SAMTIDIGHED: Filteret kræver at sagen stadig er ledig og åben.
//MongoDB udfører find + opdatering som én atomisk operation på dokumentet,
//så hvis Ida og Noah kommer samtidigt, kan kun den ene matche filteret.
//Returnerer true hvis vi fik sagen, false hvis en anden nåede det først
export async function assignIfFree(ticketId, employeeId) {
    const result = await db.collection("tickets").updateOne(
        { _id: new ObjectId(ticketId), assignedTo: null, status: "open" },
        { $set: { assignedTo: new ObjectId(employeeId) } }
    );
    return result.modifiedCount === 1;
}
