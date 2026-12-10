//Laver en fejl med statuskode, som errorHandler kan sende videre (samme mønster som buildCharacter)
//expose = true betyder at beskeden er skrevet af os og er sikker at vise brugeren
export function httpError(status, message) {
    const err = new Error(message);
    err.status = status;
    err.expose = true;
    return err;
}
