const API_URL = "https://campussphere-ucwx.onrender.com";
const cards = document.getElementById("cards");
const content = document.getElementById("content");
const status = document.getElementById("status");

async function fetchData(endpoint) {
    const response = await fetch(API_URL + "/" + endpoint);

    if (!response.ok) {
        throw new Error("API request failed");
    }

    return await response.json();
}

async function loadDashboard() {
    try {
        document.getElementById("heading").textContent =
            "Campus Overview";

        const data = await fetchData("dashboard");

        cards.replaceChildren();

        for (const [key, value] of Object.entries(data)) {
            const card = document.createElement("div");
            card.className = "card";

            const number = document.createElement("h2");
            number.textContent = value;

            const label = document.createElement("p");
            label.textContent = key;

            card.append(number, label);
            cards.appendChild(card);
        }

        document.getElementById("section-title").textContent =
            "Upcoming Events";

        const events = await fetchData("events");

        renderTable(events.filter(event =>
            event.status === "Upcoming"
        ));

        status.textContent = "Database Connected";

    } catch (error) {
        showError(error);
    }
}

async function loadData(endpoint) {
    try {
        const data = await fetchData(endpoint);

        cards.replaceChildren();

        const title = endpoint === "analytics/students"
            ? "Student Analytics"
            : endpoint.charAt(0).toUpperCase() + endpoint.slice(1);

        document.getElementById("heading").textContent = title;
        document.getElementById("section-title").textContent = title;

        renderTable(data);

        status.textContent = "Database Connected";

    } catch (error) {
        showError(error);
    }
}

function renderTable(data) {
    content.replaceChildren();

    if (data.length === 0) {
        content.textContent = "No records found";
        return;
    }

    const columns = [...new Set(data.flatMap(Object.keys))];
    const table = document.createElement("table");
    const header = table.createTHead().insertRow();

    columns.forEach(column => {
        const th = document.createElement("th");
        th.textContent = column.replaceAll("_", " ");
        header.appendChild(th);
    });

    const body = table.createTBody();

    data.forEach(item => {
        const row = body.insertRow();

        columns.forEach(column => {
            const cell = row.insertCell();
            const value = item[column];

            cell.textContent = Array.isArray(value)
                ? value.join(", ")
                : value ?? "-";
        });
    });

    content.appendChild(table);
}

function showError(error) {
    status.textContent = "Connection Error";
    content.textContent = error.message;
}

loadDashboard();

async function addStudent(event) {
    event.preventDefault();

    const student = {
        roll_no: Number(document.getElementById("roll_no").value),
        name: document.getElementById("name").value,
        branch: document.getElementById("branch").value,
        year: Number(document.getElementById("year").value),
        marks: Number(document.getElementById("marks").value),
        skills: document.getElementById("skills").value
            .split(",").map(s => s.trim()).filter(Boolean)
    };

    try {
        const response = await fetch(API_URL +"/students", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(student)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(JSON.stringify(result.detail));
        }

        alert(result.message);
        event.target.reset();
        loadData("students");

    } catch (error) {
        alert(error.message);
    }
}

const originalLoadData = loadData;

loadData = async function(endpoint) {
    document.getElementById("student-form").hidden =
        endpoint !== "students";

    await originalLoadData(endpoint);
};

const originalLoadDashboard = loadDashboard;

loadDashboard = async function() {
    document.getElementById("student-form").hidden = true;
    await originalLoadDashboard();
};


async function updateMarks(roll_no) {
    const marks = prompt("Enter new marks:");

    if (marks === null) return;

    if (marks.trim() === "" || !Number.isFinite(Number(marks))
        || Number(marks) < 0 || Number(marks) > 100) {
        alert("Enter valid marks between 0 and 100");
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/students/${roll_no}?marks=${Number(marks)}`,
            {method: "PUT"}
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.detail);
        }

        alert(result.message);
        loadData("students");

    } catch (error) {
        alert(error.message);
    }
}

async function deleteStudent(roll_no) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/students/${roll_no}`,
            {method: "DELETE"}
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.detail);
        }

        alert(result.message);
        loadData("students");

    } catch (error) {
        alert(error.message);
    }
}


const previousRenderTable = renderTable;

renderTable = function(data) {
    previousRenderTable(data);

    if (document.getElementById("heading").textContent !== "Students") {
        return;
    }

    const search = document.createElement("input");
    search.placeholder = "Search by name or roll number...";
    search.className = "search-box";

    content.prepend(search);

    const table = content.querySelector("table");

    if (!table) return;

    const th = document.createElement("th");
    th.textContent = "Actions";
    table.tHead.rows[0].appendChild(th);

    const rows = Array.from(table.tBodies[0].rows);

    rows.forEach((row, index) => {
        const student = data[index];
        const cell = row.insertCell();

        const edit = document.createElement("button");
        edit.textContent = "Edit";
        edit.className = "action-btn";
        edit.onclick = () => updateMarks(student.roll_no);

        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.className = "action-btn delete-btn";
        remove.onclick = () => deleteStudent(student.roll_no);

        cell.append(edit, remove);
    });

    search.addEventListener("input", () => {
        const query = search.value.toLowerCase().trim();

        rows.forEach((row, index) => {
            const student = data[index];

            const match =
                student.name.toLowerCase().includes(query) ||
                String(student.roll_no).includes(query);

            row.hidden = !match;
        });
    });
};


const analyticsRenderTable = renderTable;

renderTable = function(data) {
    analyticsRenderTable(data);

    const heading = document.getElementById("heading").textContent;

    if (heading !== "Student Analytics") return;

    const chart = document.createElement("div");
    chart.className = "analytics-chart";

    const title = document.createElement("h2");
    title.textContent = "Branch-wise Average Marks";
    chart.appendChild(title);

    data.forEach(item => {
        const label = document.createElement("p");

        label.textContent =
            `${item._id} - ${item.average_marks.toFixed(2)}%`;

        const track = document.createElement("div");
        track.className = "bar-track";

        const bar = document.createElement("div");
        bar.className = "chart-bar";

        bar.style.width =
            Math.max(0, Math.min(100, item.average_marks)) + "%";

        track.appendChild(bar);
        chart.append(label, track);
    });

    content.prepend(chart);
};

