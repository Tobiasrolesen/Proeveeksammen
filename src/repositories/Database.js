import mongoose from "mongoose";

//Forbinder når filen importeres. Mongoose sætter forespørgsler i kø, indtil forbindelsen er klar
export const connection = mongoose.connect("mongodb://localhost:27017/supportdesk");
