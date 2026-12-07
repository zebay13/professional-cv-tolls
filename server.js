const express = require("express");
const rateLimit = require("express-rate-limit");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GEMINI_API_KEY;

app.use(express.json({ limit: "20kb" }));
app.use(express.static(__dirname));

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Batas bantuan AI sementara tercapai. Silakan coba lagi nanti." }
});

app.post("/api/improve", aiLimiter, async (req, res) => {
  try {
    if (!API_KEY) {
      return res.status(503).json({
        error: "Fitur AI belum dikonfigurasi oleh pengelola website."
      });
    }

    const { field, text, role = "" } = req.body || {};
    if (!["duties", "skills"].includes(field) ||
        typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "Data tidak valid." });
    }
    if (text.length > 5000 || String(role).length > 200) {
      return res.status(413).json({ error: "Teks terlalu panjang." });
    }

    const instruction = field === "duties"
      ? "Perbaiki teks tugas/pengalaman kerja menjadi poin CV yang jelas, profesional, ringkas, dan faktual. Jangan mengarang angka, pencapaian, jabatan, atau tanggung jawab yang tidak disebutkan. Pertahankan bahasa Indonesia."
      : "Rapikan daftar keahlian menjadi daftar singkat yang relevan untuk CV. Jangan menambahkan kemampuan yang tidak disebutkan. Pertahankan bahasa Indonesia.";

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(API_KEY),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: "Kamu adalah asisten penulisan CV yang jujur dan profesional. " + instruction }] },
          contents: [{ role: "user", parts: [{ text: "Posisi yang dituju: " + role + "\nTeks asli:\n" + text }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 700 }
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      console.error("Gemini API status:", response.status);
      return res.status(502).json({ error: "Layanan AI sedang tidak tersedia. Periksa konfigurasi dan kuota API." });
    }
    const result = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
    if (!result) return res.status(502).json({ error: "AI tidak memberikan hasil. Coba lagi." });
    res.json({ result });
  } catch (err) {
    console.error("AI error:", err.message);
    res.status(500).json({ error: "Terjadi gangguan pada server. Coba lagi nanti." });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`PROFESSIONAL CV TOLLS berjalan pada port ${PORT}`);
});
