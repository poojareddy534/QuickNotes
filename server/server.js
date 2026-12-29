
const express = require("express");
const fs = require("fs").promises;
const path = require("path");
const { randomUUID } = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const NOTES_FILE = path.join(__dirname, "notes.json");

// Middleware
app.use(express.json({ limit: "100kb" }));

// Serve frontend
app.use(express.static(path.join(__dirname, "../public")));

// Read notes from JSON file
async function readNotes() {
    try {
        const data = await fs.readFile(NOTES_FILE, "utf-8");
        const notes = JSON.parse(data);

        if (!Array.isArray(notes)) {
            throw new Error("Invalid notes storage format");
        }

        return notes;
    } catch (error) {
        if (error.code === "ENOENT") {
            await saveNotes([]);
            return [];
        }

        throw error;
    }
}

// Save notes to JSON file
async function saveNotes(notes) {
    await fs.writeFile(
        NOTES_FILE,
        JSON.stringify(notes, null, 2),
        "utf-8"
    );
}

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "success",
        message: "QuickNotes server is running"
    });
});

// GET: Retrieve all notes
app.get("/notes", async (req, res) => {
    try {
        const notes = await readNotes();
        res.status(200).json(notes);
    } catch (error) {
        console.error("GET notes error:", error);

        res.status(500).json({
            message: "Failed to retrieve notes"
        });
    }
});

// POST: Create a new note
app.post("/notes", async (req, res) => {
    try {
        const { text } = req.body || {};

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

        notes.unshift(newNote);

        await saveNotes(notes);

        res.status(201).json(newNote);

    } catch (error) {
        console.error("POST note error:", error);

        res.status(500).json({
            message: "Failed to create note"
        });
    }
});

// DELETE: Delete a note by ID
app.delete("/notes/:id", async (req, res) => {
    try {
        const notes = await readNotes();

        const updatedNotes = notes.filter(
            note => note.id !== req.params.id
        );

        if (updatedNotes.length === notes.length) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        await saveNotes(updatedNotes);

        res.status(200).json({
            message: "Note deleted successfully"
        });

    } catch (error) {
        console.error("DELETE note error:", error);

        res.status(500).json({
            message: "Failed to delete note"
        });
    }
});

// Handle invalid JSON requests
app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400) {
        return res.status(400).json({
            message: "Invalid JSON request body"
        });
    }

    next(error);
});

// Start server
app.listen(PORT, () => {
    console.log(`QuickNotes running at http://localhost:${PORT}`);
});
