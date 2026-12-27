
const express = require("express");
const fs = require("fs").promises;
const path = require("path");
const { randomUUID } = require("crypto");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// JSON storage location
const NOTES_FILE = path.join(__dirname, "notes.json");

// Read notes
async function readNotes() {
    const data = await fs.readFile(NOTES_FILE, "utf-8");
    return JSON.parse(data);
}

// Save notes
async function saveNotes(notes) {
    await fs.writeFile(
        NOTES_FILE,
        JSON.stringify(notes, null, 2)
    );
}

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to Quick Notes API!");
});

// GET: Retrieve all notes
app.get("/notes", async (req, res) => {
    try {
        const notes = await readNotes();
        res.json(notes);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch notes"
        });
    }
});

// POST: Create a new note
app.post("/notes", async (req, res) => {
    try {
        const { title, content } = req.body;

        // Validate input
        if (
            typeof title !== "string" ||
            typeof content !== "string" ||
            !title.trim() ||
            !content.trim()
        ) {
            return res.status(400).json({
                message: "Title and content are required"
            });
        }

        // Get existing notes
        const notes = await readNotes();

        // Create new note
        const newNote = {
            id: randomUUID(),
            title: title.trim(),
            content: content.trim(),
            createdAt: new Date().toISOString()
        };

        // Add note
        notes.push(newNote);

        // Save to JSON file
        await saveNotes(notes);

        // Send response
        res.status(201).json(newNote);

    } catch (error) {
        res.status(500).json({
            message: "Failed to create note"
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
