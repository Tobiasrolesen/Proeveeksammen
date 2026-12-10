import app from "./app.js";
import { getDb } from "./db.js";

const PORT = process.env.PORT || 3000;

//Vi tjekker forbindelsen til MongoDB før vi starter serveren
async function start() {
    try {
        await getDb();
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
