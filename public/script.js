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

    //Tøm listen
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

        //Kun ledige og åbne sager får en "Overtag"-knap
        if (!ticket.assignedTo && ticket.status === "open") {
            const button = document.createElement("button");
            button.textContent = "Overtag";
            //Arrow-funktion, så assignTicket først kaldes ved klik og får det rigtige id med
            button.addEventListener("click", () => assignTicket(ticket._id));
            item.appendChild(button);
        }

        //Kun den ansvarlige medarbejder (den der er valgt i dropdown) får knapper til at skifte status
        if (ticket.assignedTo === employeeSelect.value) {
            if (ticket.status === "open") {
                const button = document.createElement("button");
                button.textContent = "Start behandling";
                button.addEventListener("click", () => changeStatus(ticket._id, "in_progress"));
                item.appendChild(button);
            }
            if (ticket.status === "in_progress") {
                const button = document.createElement("button");
                button.textContent = "Afslut";
                button.addEventListener("click", () => changeStatus(ticket._id, "closed"));
                item.appendChild(button);
            }
        }

        list.appendChild(item);
    }
}

//Sender en overtagelse til API'et med den medarbejder, der er valgt i dropdown
async function assignTicket(ticketId) {
    try {
        const response = await fetch("/api/assignments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ticketId: ticketId, employeeId: employeeSelect.value })
        });
        const data = await response.json();

        //Fx 409 hvis en anden nåede at overtage sagen først
        if (!response.ok) {
            showMessage(data.error, "error");
        } else {
            showMessage("Sagen er overtaget", "success");
        }
        //Hent listen igen, så vi altid viser hvad der står i databasen
        await loadTickets();
    } catch (err) {
        showMessage("Kunne ikke kontakte serveren", "error");
    }
}

//Sender et statusskift til API'et. PATCH fordi vi kun ændrer ét felt på sagen
async function changeStatus(ticketId, status) {
    try {
        const response = await fetch(`/api/tickets/${ticketId}/status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: status, employeeId: employeeSelect.value })
        });
        const data = await response.json();

        //Fx 403 hvis man ikke er ansvarlig, eller 409 ved et ugyldigt statusskift
        if (!response.ok) {
            showMessage(data.error, "error");
        } else {
            showMessage(`Status er ændret til ${STATUS_TEXT[data.status]}`, "success");
        }
        await loadTickets();
    } catch (err) {
        showMessage("Kunne ikke kontakte serveren", "error");
    }
}

//Når man skifter medarbejder, tegnes listen igen, så knapperne passer til den der er logget ind
employeeSelect.addEventListener("change", loadTickets);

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
