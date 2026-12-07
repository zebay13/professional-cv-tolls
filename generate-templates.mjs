import fs from "node:fs";

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("GEMINI_API_KEY belum diatur sebagai GitHub Actions secret.");
  process.exit(1);
}

const path = "templates/generated.json";
const catalogue = JSON.parse(fs.readFileSync(path, "utf8"));
catalogue.templates ??= [];

const prompt = `Buat SATU tema desain CV profesional baru untuk website pembuat CV Indonesia.
Tema harus berbeda dari daftar nama berikut: ${catalogue.templates.slice(-80).map(t=>t.name).join(", ") || "belum ada"}.
Keluarkan HANYA JSON valid dengan properti:
name (nama singkat bahasa Indonesia),
description (deskripsi satu kalimat),
accent (warna hex #RRGGBB),
soft (warna latar lembut hex #RRGGBB),
nameColor (warna nama utama hex #RRGGBB),
fontFamily (pilih persis salah satu: Arial, sans-serif | Georgia, serif | Inter, system-ui, sans-serif | Verdana, sans-serif).
Buat kombinasi warna yang kontras, mudah dibaca, cocok untuk CV kerja, tidak norak, dan tidak meniru merek. Jangan keluarkan CSS, HTML, JavaScript, atau teks selain JSON.`;

const response = await fetch(
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(apiKey),
  {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({
      contents: [{parts:[{text:prompt}]}],
      generationConfig: {responseMimeType:"application/json", temperature:0.9}
    })
  }
);
if (!response.ok) {
  console.error("Gemini API gagal:", response.status, await response.text());
  process.exit(1);
}
const payload = await response.json();
const raw = payload.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("") || "";
let theme;
try { theme = JSON.parse(raw); }
catch { console.error("Jawaban AI bukan JSON valid:", raw); process.exit(1); }

const hex = /^#[0-9a-fA-F]{6}$/;
const allowedFonts = ["Arial, sans-serif","Georgia, serif","Inter, system-ui, sans-serif","Verdana, sans-serif"];
if (!theme.name || !hex.test(theme.accent) || !hex.test(theme.soft) || !hex.test(theme.nameColor)) {
  console.error("Tema AI tidak lolos validasi warna/nama."); process.exit(1);
}
if (!allowedFonts.includes(theme.fontFamily)) theme.fontFamily = "Arial, sans-serif";

const slug = String(theme.name).toLowerCase()
  .normalize("NFKD").replace(/[\u0300-\u036f]/g,"")
  .replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,35) || "desain-baru";
const id = `ai-${slug}-${Date.now().toString(36)}`;
catalogue.templates.push({
  id, name: String(theme.name).slice(0,50),
  description: String(theme.description || "Tema CV profesional baru.").slice(0,160),
  accent: theme.accent, soft: theme.soft, nameColor: theme.nameColor,
  fontFamily: theme.fontFamily,
  createdAt: new Date().toISOString()
});
fs.writeFileSync(path, JSON.stringify(catalogue, null, 2) + "\n");
console.log("Template berhasil ditambahkan:", theme.name);
