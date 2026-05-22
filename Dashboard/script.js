const API_URL = "http://127.0.0.1:8000"

const form =
    document.getElementById("voyageForm")

const boatTable =
    document.getElementById("boatsTable")

// ---------------- LOGIN CHECK ----------------

if (!localStorage.getItem("loggedIn")) {

    window.location.href = "login.html"
}

// ---------------- SECTION NAVIGATION ----------------

function showSection(sectionId) {

    document.querySelectorAll(".section")
    .forEach(section => {

        section.classList.remove("activeSection")
    })

    document.getElementById(sectionId)
    .classList.add("activeSection")
}

// ---------------- LOGOUT ----------------

function logout() {

    localStorage.removeItem("loggedIn")

    window.location.href = "login.html"
}

// ---------------- LIVE CLOCK ----------------

function updateClock() {

    document.getElementById("clock").innerHTML =
        new Date().toLocaleString()
}

setInterval(updateClock, 1000)

updateClock()

// ---------------- ALERT FUNCTION ----------------

function showAlert(message){

    const alertsContainer =
        document.getElementById("alertsContainer")

    alertsContainer.innerHTML = `
    
        <div class="alertBox">

            ${message}

        </div>
    `
}

// ---------------- LOAD BOATS ----------------

async function loadBoats() {

    try {

        const response = await fetch(
            `${API_URL}/boats`
        )

        const boats = await response.json()

        boatTable.innerHTML = ""

        let active = 0
        let overdue = 0
        let returned = 0

        boats.forEach((boat) => {

            let status = boat.status

            // ---------------- AUTO OVERDUE ----------------

            const now = new Date()

            const expected = new Date()

            if (boat.expected_return) {

                const parts =
                    boat.expected_return.split(":")

                expected.setHours(parts[0])

                expected.setMinutes(parts[1])

                if (
                    now > expected &&
                    boat.status === "ACTIVE"
                ) {

                    status = "OVERDUE"

                    showAlert(
                        `⚠ ${boat.boat_name} is OVERDUE!`
                    )
                }
            }

            // ---------------- COUNTERS ----------------

            if (status === "ACTIVE") {
                active++
            }

            if (status === "OVERDUE") {
                overdue++
            }

            if (status === "RETURNED") {
                returned++
            }

            // ---------------- TABLE ----------------

            boatTable.innerHTML += `
            
            <tr class="
                ${status === "OVERDUE"
                    ? "blinkRed"
                    : ""}
            ">

                <td>${boat.id}</td>

                <td>${boat.boat_name}</td>

                <td>${boat.fisherman_name}</td>

                <td>${boat.fishing_area}</td>

                <td>

                    <span class="
                        ${status === "OVERDUE"
                            ? "overdue"
                            : ""}

                        ${status === "RETURNED"
                            ? "returned"
                            : ""}
                    ">

                        ${status}

                    </span>

                </td>

                <td>${boat.departure_time}</td>

                <td>${boat.expected_return}</td>

                <td>

                    <button
                        onclick="markReturned(${boat.id})"
                    >
                        Returned
                    </button>

                    <button
                        onclick="deleteBoat(${boat.id})"
                    >
                        Delete
                    </button>

                </td>

            </tr>
            `
        })

        // ---------------- DASHBOARD COUNTS ----------------

        document.getElementById("totalBoats")
        .innerHTML = boats.length

        document.getElementById("activeBoats")
        .innerHTML = active

        document.getElementById("overdueBoats")
        .innerHTML = overdue

        document.getElementById("returnedBoats")
        .innerHTML = returned

    }

    catch(error) {

        console.log(error)

        alert("Backend Server Disconnected")
    }
}

// ---------------- REGISTER VOYAGE ----------------

form.addEventListener("submit", async (e) => {

    e.preventDefault()

    const boat_name =
        document.getElementById("boat_name").value

    const fisherman_name =
        document.getElementById("fisherman_name").value

    const fishing_area =
        document.getElementById("fishing_area").value

    const contact_number =
        document.getElementById("contact_number").value

    const departure_time =
        document.getElementById("departure_time").value

    const expected_return =
        document.getElementById("expected_return").value

    try {

        const response = await fetch(
            `${API_URL}/boats`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    boat_name,
                    fisherman_name,
                    fishing_area,
                    contact_number,
                    departure_time,
                    expected_return
                })
            }
        )

        if (!response.ok) {

            throw new Error("Server Error")
        }

        alert("Voyage Registered")

        form.reset()

        loadBoats()

    }

    catch(error) {

        console.log(error)

        alert("Cannot Connect To Backend")
    }
})

// ---------------- DELETE BOAT ----------------

async function deleteBoat(id) {

    try {

        await fetch(
            `${API_URL}/boats/${id}`,
            {
                method: "DELETE"
            }
        )

        loadBoats()

    }

    catch(error) {

        console.log(error)
    }
}

// ---------------- MARK RETURNED ----------------

async function markReturned(id) {

    try {

        await fetch(
            `${API_URL}/boats/${id}/returned`,
            {
                method: "PUT"
            }
        )

        loadBoats()

    }

    catch(error) {

        console.log(error)
    }
}

// ---------------- AUTO REFRESH ----------------

loadBoats()

setInterval(loadBoats, 10000)
