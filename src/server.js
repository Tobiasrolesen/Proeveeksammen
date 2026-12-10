import app from "./app.js";
import { db } from "./repositories/Database.js";

const PORT = process.env.PORT || 3000;

//Vi tjekker at MongoDB svarer før vi starter serveren (ligesom loadCharacters i Star Wars)
async function start() {
    try {
        await db.command({ ping: 1 });
        console.log("Forbundet til MongoDB");
    } catch (err) {
        console.error("Kunne ikke forbinde til MongoDB - serveren starter ikke:", err.message);
        process.exit(1);
    }

    app.listen(PORT, () => {
        console.log(`Server is running at: http://localhost:${PORT}`);
    });
}

start();
