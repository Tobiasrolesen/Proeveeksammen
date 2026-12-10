//notFound behøver ikke next, da den altid sender et svar
export function notFound(req, res) {
    res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} findes ikke` });
}

//Med 4 parametre ved Express at det er en errorhandler. Den fanger fejl, så serveren ikke lukker ned
export function errorHandler(err, req, res, next) {
    //Der kan kun sendes ét svar per request
    if (res.headersSent) {
        return next(err);
    }
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Ugyldig JSON" });
    }
    if (err.status >= 400 && err.status < 500) {
        //expose fortæller om beskeden er sikker at vise til brugeren
        const message = err.expose ? err.message : "Forespørgslen kunne ikke gennemføres";
        return res.status(err.status).json({ error: message });
    }
    console.error(err);
    res.status(500).json({ error: "Intern serverfejl" });
}
