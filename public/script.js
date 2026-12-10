const list = document.getElementById("ticket-list");
const employeeSelect = document.getElementById("employee");
const message = document.getElementById("message");

//Danske navne til statusserne fra databasen
const STATUS_TEXT = { open: "Åben", in_progress: "Under behandling", closed: "Afsluttet" };

//Vi gemmer medarbejderne, så vi kan slå navnet op ud fra assignedTo
let employees = [];

//Viser en besked til brugeren, type er "error" eller "success"
function showMessage(text, type) {
    message.textContent = text;
    message.className = type;
}

async function loadEmployees() {
    //GET er standard, når man ikke angiver en metode i fetch
    const response = await fetch("/api/employees");
    if (!response.ok) {
        showMessage(`Kunne ikke hente medarbejdere (fejl ${response.status})`, "error");
        return;
    }
    employees = await response.json();

    //Fylder dropdown med en <option> per medarbejder
    for (const employee of employees) {
        const option = document.createElement("option");
        option.value = employee._id;
        option.textContent = employee.name;
        employeeSelect.appendChild(option);
    }
}

async function loadTickets() {
    const response = await fetch("/api/tickets");
    if (!response.ok) {
        showMessage(`Kunne ikke hente sager (fejl ${response.status})`, "error");
        return;
    }
    //Laver JSON-teksten om til et JavaScript-array
    const tickets = await response.json();

    list.innerHTML = "";
    for (const ticket of tickets) {
        //find() giver medarbejderen hvis _id matcher, ellers undefined (= sagen er ledig)
        const employee = employees.find((e) => e._id === ticket.assignedTo);

        const item = document.createElement("li");
        //Klassen bruges i CSS til at farve sagen efter status
        item.className = `ticket ${ticket.status}`;

        //textContent i stedet for innerHTML, så tekst fra databasen ikke kan køres som HTML
        const title = document.createElement("h3");
        title.textContent = ticket.title;

        const description = document.createElement("p");
        description.textContent = ticket.description;

        const info = document.createElement("p");
        info.className = "info";
        info.textContent = `Status: ${STATUS_TEXT[ticket.status]} · Ansvarlig: ${employee ? employee.name : "Ledig"}`;

        item.append(title, description, info);
        list.appendChild(item);
    }
}

//Medarbejdere skal hentes først, så vi kan vise navnet på den ansvarlige
async function start() {
    try {
        await loadEmployees();
        await loadTickets();
    } catch (err) {
        showMessage("Kunne ikke kontakte serveren", "error");
    }
}

start();
