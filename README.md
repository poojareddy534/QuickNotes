## ✨ Features

- Create and save notes.
- View all saved notes.
- Delete notes when no longer needed.
- Search notes by keywords.
- Filter notes by date.
- Sort notes by newest, oldest, or alphabetical order.
- Responsive interface for different screen sizes.
- Asynchronous API communication using JavaScript Fetch API.

## 🛠️ Technologies Used

- **Frontend:** HTML5, CSS3, JavaScript
- **Backend:** Node.js, Express.js
- **Storage:** JSON file-based storage
- **Communication:** REST API, Fetch API

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/notes` | Retrieve all notes |
| POST | `/notes` | Create a new note |
| DELETE | `/notes/:id` | Delete a note |

### Example POST Request

```json
{
  "text": "Complete my QuickNotes project"
}
```

## 💻 Run Locally

1. Clone the repository:

```bash
git clone https://github.com/poojareddy534/QuickNotes.git
```

2. Navigate to the project folder:

```bash
cd QuickNotes
```

3. Install dependencies:

```bash
npm install
```

4. Start the application:

```bash
npm start
```

5. Open your browser and visit:

```text
http://localhost:3000
```

## 📁 Project Structure

```text
QuickNotes/
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── server/
│   ├── server.js
│   └── notes.json
├── package.json
├── package-lock.json
└── README.md
```

## 👩‍💻 Author

**Kadipikonda Pooja Reddy**

[GitHub Profile](https://github.com/poojareddy534)