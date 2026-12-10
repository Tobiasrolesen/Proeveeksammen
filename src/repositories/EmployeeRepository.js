import "./Database.js";
import { Employee } from "../models/Employee.js";

//Repositoriet er det eneste sted vi taler med databasen om medarbejdere
export async function findAll() {
    return Employee.find();
}

//Finder én medarbejder ud fra id. Returnerer null hvis den ikke findes
export async function findById(id) {
    return Employee.findById(id);
}
