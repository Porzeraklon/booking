require('dotenv').config();
const express = require('express');
const mariadb = require('mariadb');
const cors = require('cors');
const path = require('path'); // Potrzebne do ścieżek plików

const app = express();
const PORT = process.env.SERVER_PORT || 3000;

app.use(cors());
app.use(express.json());

// --- KLUCZOWA ZMIANA: SERWOWANIE PLIKÓW ---
// Node szuka plików w folderze ../client (czyli wychodzi z folderu server i wchodzi do client)
app.use(express.static(path.join(__dirname, '../client')));

// Konfiguracja bazy
const pool = mariadb.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 5
});

// --- API ---

app.get('/api/locations', async (req, res) => {
    let conn;
    try {
        conn = await pool.getConnection();
        const rows = await conn.query("SELECT id, name FROM locations");
        res.json(rows);
    } catch (err) {
        console.error("Błąd bazy:", err);
        res.status(500).send("Błąd serwera");
    } finally {
        if (conn) conn.end();
    }
});

app.get('/api/offers', async (req, res) => {
    let conn;
    try {
        conn = await pool.getConnection();
        const locationId = req.query.location_id;
        const guests = req.query.guests || 1;

        let query = "SELECT * FROM accommodations WHERE 1=1";
        const params = [];

        if (locationId) {
            query += " AND location_id = ?";
            params.push(locationId);
        }
        if (guests) {
            query += " AND max_guests >= ?";
            params.push(guests);
        }

        const rows = await conn.query(query, params);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).send("Błąd serwera");
    } finally {
        if (conn) conn.end();
    }
});

app.post('/api/reservation', async (req, res) => {
    let conn;
    try {
        const data = req.body;
        conn = await pool.getConnection();

        const query = `
            INSERT INTO reservations 
            (accommodation_id, check_in, check_out, guests_adults, guests_children, first_name, last_name, email, phone, country)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const result = await conn.query(query, [
            data.accommodation_id, data.check_in, data.check_out,
            data.guests_adults, data.guests_children,
            data.first_name, data.last_name, data.email, data.phone, data.country
        ]);

        res.json({ message: "Rezerwacja zapisana", reservationId: result.insertId.toString() });
    } catch (err) {
        console.error(err);
        res.status(500).send("Błąd zapisu");
    } finally {
        if (conn) conn.end();
    }
});

// Start serwera
app.listen(PORT, () => {
    console.log(`Serwer i strona działają pod adresem: http://localhost:${PORT}`);
});
