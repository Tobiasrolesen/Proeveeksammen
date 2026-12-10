import mongoose from "mongoose";

//Schemaet beskriver en supportmedarbejder
const employeeSchema = new mongoose.Schema({
    name: { type: String, required: true }
});

//Mongoose laver "Employee" om til collectionen "employees"
export const Employee = mongoose.model("Employee", employeeSchema);
