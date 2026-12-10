import "./Database.js";
import { Assignment } from "../models/Assignment.js";

//Gemmer en gennemført overtagelse. create() validerer mod schemaet og returnerer den med sit nye _id
export async function insert(assignment) {
    return Assignment.create(assignment);
}

//Henter alle registrerede overtagelser
export async function findAll() {
    return Assignment.find();
}
