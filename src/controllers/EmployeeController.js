import * as employeeService from "../services/EmployeeService.js";

export async function getAllEmployees(req, res) {
    const employees = await employeeService.getAllEmployees();
    res.status(200).json(employees);
}
