const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public'))); // serve HTML, CSS, images

// Get candidate by ID
app.get('/candidate/:id', (req, res) => {
    const id = req.params.id;
    fs.readFile('candidates.json', 'utf-8', (err, data) => {
        if (err) return res.status(500).send('Server error');
        let candidates = JSON.parse(data || "[]");
        const candidate = candidates.find(c => c.id === id);
        res.json({ name: candidate ? candidate.name : "Guest" });
    });
});

// Save candidate info (admission form)
app.post('/candidate', (req, res) => {
    const { id, name } = req.body;
    if (!id || !name) return res.status(400).send('Missing id or name');

    fs.readFile('candidates.json', 'utf-8', (err, data) => {
        if (err) return res.status(500).send('Server error');
        let candidates = JSON.parse(data || "[]");
        const existing = candidates.find(c => c.id === id);
        if (existing) {
            existing.name = name;
        } else {
            candidates.push({ id, name });
        }
        fs.writeFile('candidates.json', JSON.stringify(candidates, null, 2), err => {
            if (err) return res.status(500).send('Failed to save');
            res.json({ message: 'Saved successfully' });
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
