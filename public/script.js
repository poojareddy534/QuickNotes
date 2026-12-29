
const noteForm = document.getElementById("noteForm");
const noteText = document.getElementById("noteText");
const notesList = document.getElementById("notesList");
const recentNotes = document.getElementById("recentNotes");
const message = document.getElementById("message");
const addButton = document.getElementById("addButton");
const searchInput = document.getElementById("searchInput");
const dateFilter = document.getElementById("dateFilter");
const sortSelect = document.getElementById("sortSelect");

const pages = {
    dashboard: document.getElementById("dashboardPage"),
    create: document.getElementById("createPage"),
    notes: document.getElementById("notesPage")
};

let allNotes = [];

function showPage(pageName) {
    Object.entries(pages).forEach(([name, page]) => {
        page.classList.toggle("active", name === pageName);
    });

    document.querySelectorAll(".nav-link").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageName
        );
    });

    const headings = {
        dashboard: "Dashboard",
        create: "Create Note",
        notes: "My Notes"
    };

    document.getElementById("pageHeading").textContent =
        headings[pageName];

    if (pageName === "create") {
        noteText.focus();
    }

    if (pageName === "notes") {
        renderNotes();
    }
}

document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

function showMessage(text, isError = false) {
    message.textContent = text;
    message.style.color = isError ? "#d64c5c" : "#198754";
}

function formatDate(dateString) {
    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

function createNoteCard(note) {
    const card = document.createElement("article");
    card.className = "note-card";

    const content = document.createElement("p");
    content.className = "note-content";
    content.textContent = note.text;

    const meta = document.createElement("div");
    meta.className = "note-meta";

    const date = document.createElement("span");
    date.className = "note-date";
    date.textContent = formatDate(note.createdAt);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
        deleteNote(note.id);
    });

    meta.append(date, deleteButton);
    card.append(content, meta);

    return card;
}

function showEmpty(container, text) {
    container.replaceChildren();

    const empty = document.createElement("div");
    empty.className = "empty-state";

    const icon = document.createElement("span");
    icon.textContent = "✧";

    const description = document.createElement("p");
    description.textContent = text;

    empty.append(icon, description);
    container.appendChild(empty);
}

function renderDashboard() {
    document.getElementById("dashboardCount").textContent =
        allNotes.length;

    document.getElementById("sidebarCount").textContent =
        allNotes.length;

    document.getElementById("latestActivity").textContent =
        allNotes.length
            ? new Date(allNotes[0].createdAt).toLocaleDateString()
            : "—";

    recentNotes.replaceChildren();

    if (allNotes.length === 0) {
        showEmpty(recentNotes, "Your workspace is waiting for its first note.");
        return;
    }

    allNotes.slice(0, 3).forEach(note => {
        recentNotes.appendChild(createNoteCard(note));
    });
}

function renderNotes() {
    const query = searchInput.value.trim().toLowerCase();
    const filter = dateFilter.value;
    const sort = sortSelect.value;

    let filtered = allNotes.filter(note =>
        note.text.toLowerCase().includes(query)
    );

    const now = new Date();

    if (filter !== "all") {
        filtered = filtered.filter(note => {
            const created = new Date(note.createdAt);

            if (Number.isNaN(created.getTime())) return false;

            if (filter === "today") {
                return created.toDateString() === now.toDateString();
            }

            const days = filter === "week" ? 7 : 30;
            const difference = now.getTime() - created.getTime();

            return difference >= 0 &&
                difference <= days * 24 * 60 * 60 * 1000;
        });
    }

    if (sort === "newest") {
        filtered.sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );
    } else if (sort === "oldest") {
        filtered.sort((a, b) =>
            new Date(a.createdAt) - new Date(b.createdAt)
        );
    } else {
        filtered.sort((a, b) =>
            a.text.localeCompare(b.text)
        );
    }

    document.getElementById("notesCount").textContent =
        `${filtered.length} ${filtered.length === 1 ? "note" : "notes"} found`;

    notesList.replaceChildren();

    if (filtered.length === 0) {
        showEmpty(
            notesList,
            allNotes.length === 0
                ? "No notes yet. Create your first note!"
                : "No notes match your search or date filter."
        );
        return;
    }

    filtered.forEach(note => {
        notesList.appendChild(createNoteCard(note));
    });
}

async function fetchNotes() {
    try {
        const response = await fetch("/notes");

        if (!response.ok) {
            throw new Error("Unable to retrieve your notes.");
        }

        allNotes = await response.json();

        renderDashboard();
        renderNotes();

    } catch (error) {
        showEmpty(
            recentNotes,
            "Unable to connect to the server. Please try again."
        );

        showEmpty(
            notesList,
            "Unable to connect to the server. Please try again."
        );

        document.getElementById("dashboardCount").textContent = "—";
        document.getElementById("sidebarCount").textContent = "—";
        document.getElementById("latestActivity").textContent = "—";

        showMessage(error.message, true);
    }
}

noteForm.addEventListener("submit", async event => {
    event.preventDefault();

    const text = noteText.value.trim();

    if (!text) {
        showMessage("Please write something before saving.", true);
        return;
    }

    addButton.disabled = true;
    addButton.textContent = "Saving...";

    try {
        const response = await fetch("/notes", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ text })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to save note.");
        }

        noteText.value = "";
        showMessage("Your note has been saved successfully!");

        await fetchNotes();

    } catch (error) {
        showMessage(error.message, true);

    } finally {
        addButton.disabled = false;
        addButton.innerHTML = 'Save Note <span>→</span>';
    }
});

async function deleteNote(id) {
    const confirmed = window.confirm(
        "Are you sure you want to delete this note?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(
            `/notes/${encodeURIComponent(id)}`,
            { method: "DELETE" }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to delete note.");
        }

        await fetchNotes();

    } catch (error) {
        alert(error.message);
    }
}

searchInput.addEventListener("input", renderNotes);
dateFilter.addEventListener("change", renderNotes);
sortSelect.addEventListener("change", renderNotes);

fetchNotes();
