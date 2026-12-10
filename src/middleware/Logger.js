//Skriver metode og url for hver request, next() sender requesten videre
function logger(req, res, next) {
    console.log(`${req.method} ${req.url}`);
    next();
}

export default logger;
