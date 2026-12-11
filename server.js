import mysql from "mysql2/promise";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import rateLimit from "express-rate-limit";

// Load environment variables from the project root
dotenv.config();
const db = mysql.createPool({
    host: process.env.FORLINK_DB_HOST,
    port: Number(process.env.FORLINK_DB_PORT || 3306),
    user: process.env.FORLINK_DB_USER,
    password: process.env.FORLINK_DB_PASS,
    database: process.env.FORLINK_DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
});
const app = express();
const PORT = 3000;

// Check API key
if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing from .env");
}

// Connect to Google Gemini
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// Allow your local FORLINK website
const allowedOrigins = [
    "http://localhost",
    "http://127.0.0.1",
    "http://localhost:5500",
    "http://127.0.0.1:5500"
];

app.use(cors({
    origin: allowedOrigins
}));

app.use(express.json({
    limit: "10kb"
}));

// Limit repeated AI requests
const aiLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    message: {
        error: "Too many requests. Please try again later."
    }
});

app.use("/api/ai", aiLimiter);

// Test if backend is running
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "FORLINK AI backend is running."
    });
});

// Test MySQL connection
app.get("/api/db-health", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT 1 AS connected");

        res.json({
            success: true,
            message: "MySQL database connected successfully!",
            database: process.env.FORLINK_DB_NAME
        });

    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed."
        });
    }
});

// Gemini AI endpoint
app.post("/api/ai", async (req, res) => {
    try {
        const { prompt } = req.body;

        if (
            typeof prompt !== "string" ||
            !prompt.trim() ||
            prompt.length > 3000
        ) {
            return res.status(400).json({
                error: "Please provide a valid prompt."
            });
        }

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt
        });

        res.json({
            success: true,
            result: response.text
        });

    } catch (error) {
        console.error("Gemini API error:", error.message);

        res.status(500).json({
            success: false,
            error: "Unable to generate AI content. Please try again."
        });
    }
});

// Start backend server
app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("       FORLINK AI SERVER");
    console.log("--------------------------------");
    console.log(`Server running at http://localhost:${PORT}`);
    console.log("Gemini API connection configured.");
});
