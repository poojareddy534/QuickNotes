
const express = require("express");
const fs = require("fs").promises;
const path = require("path");
const { randomUUID } = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "../public")));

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

// GET: Retrieve all notes
app.get("/notes", async (req, res) => {
    try {
        const notes = await readNotes();
        res.status(200).json(notes);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to fetch notes"
        });
    }
});

// POST: Create a new note
app.post("/notes", async (req, res) => {
    try {
        const { text } = req.body;

        if (typeof text !== "string" || !text.trim()) {
            return res.status(400).json({
                message: "Note text is required"
            });
        }

        const notes = await readNotes();

        const newNote = {
            id: randomUUID(),
            text: text.trim(),
            createdAt: new Date().toISOString()
        };

        notes.push(newNote);

        await saveNotes(notes);

        res.status(201).json(newNote);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to create note"
        });
    }
});

// DELETE: Delete a note
app.delete("/notes/:id", async (req, res) => {
    try {
        const notes = await readNotes();

        const updatedNotes = notes.filter(
            note => note.id !== req.params.id
        );

        if (notes.length === updatedNotes.length) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        await saveNotes(updatedNotes);

        res.status(200).json({
            message: "Note deleted successfully"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to delete note"
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
