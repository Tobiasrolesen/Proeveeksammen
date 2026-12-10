import app from "./app.js";
import { connection } from "./repositories/Database.js";

const PORT = process.env.PORT || 3000;

//Vi venter på forbindelsen til MongoDB før vi starter serveren (ligesom loadCharacters i Star Wars)
async function start() {
    try {
        await connection;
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
