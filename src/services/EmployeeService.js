import * as employeeRepository from "../repositories/EmployeeRepository.js";

//Henter alle medarbejdere, så frontend kan vise hvem der har ansvaret for en sag
export async function getAllEmployees() {
    return employeeRepository.findAll();
}
