//Kør med: node scripts/concurrency.js (serveren skal køre)
//Sender to overtagelser af SAMME ledige sag på samme tid - én fra Ida og én fra Noah
const URL = `http://localhost:${process.env.PORT || 3000}/api`;

const tickets = await (await fetch(`${URL}/tickets`)).json();
const employees = await (await fetch(`${URL}/employees`)).json();
const ticket = tickets.find((t) => t.assignedTo === null);
if (!ticket) {
    console.log("Ingen ledige sager - nulstil data først");
    process.exit(0);
}
const [ida, noah] = employees;

//Hjælper som sender én overtagelse
function assign(employee) {
    return fetch(`${URL}/assignments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId: ticket._id, employeeId: employee._id })
    });
}

//Promise.all sender begge requests uden at vente på den første
const [resIda, resNoah] = await Promise.all([assign(ida), assign(noah)]);

console.log(`Sag: ${ticket.title}`);
console.log(`${ida.name}: ${resIda.status}`, await resIda.json());
console.log(`${noah.name}: ${resNoah.status}`, await resNoah.json());
