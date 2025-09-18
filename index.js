import { GoogleGenAI } from "@google/genai";

import "dotenv/config";

import express from "express";
import multer from "multer";
import fs from "fs/promises";
import cors from "cors";

const app = express();
const upload = multer();
const ai = new GoogleGenAI({});

// inisialisasi model ai
const geminiModels = {
  text: "gemini-2.5-flash-lite",
  image: "gemini-2.5-flash",
  audio: "gemini-2.5-flash",
  document: "gemini-2.5-flash-lite",
};

// inisialisasi apk backend/server
app.use(cors()); //use ini panggil/bikin middleware
// app.use(()=> {}); //kalau ini pakai middleware sendiri
app.use(express.json()); //ini untuk memperbolehkan kita menggunakan 'Content-Type: application/json' di header

// inisialisasi route-nya
// .get() .post() .put() .patch() .delete() ->yang paling umum dipakai
// .options() -> jarang dipakai karena ini lebih ke preflight (untuk CORS umumnya)

app.post("/generate-text", async (req, res) => {
  // handle bagaimana request diterima user
  const { body } = req; //object destructuring

  // guard clause -> satpam
  if (!body) {
    // jika body nya tidak ada isinya
    res.status(400).json({message: "Tidak ada payload yang dikirim!"});
    return; //keluar lebih awal dari handler
  }
  // satpam untuk cek tipe data dari body-nya
  // req.body = [] // typeof -> object; Array.isArray(isi) //true
  // req.body = {} // typeof -> object; Array.isArray(isi) //false
  if (typeof body !== "object") {
    res.status(400).json({message: "Tipe payload-nya tidak sesuai"});
    return; //keluar lebih awal dari handler
  }

  const { message } = body;

  if (!message || typeof message !== "string") {
    res.status(400).json({message: "Pesan tidak ada atau formatnya tidak sesuai"});
    return; //keluar lebih awal dari handler
  }

  //logic mulai dari sini
  const response = await ai.models.generateContent({
    contents: message,
    model: geminiModels.text,
  });

  res.status(200).send({
    reply: response.text,
  });
});

// async function main() {
//   const response = await ai.models.generateContent({
//     model: "gemini-2.5-flash",
//     contents:
//       "Buatkan website responsif modern menggunakan HTML, CSS, JavaScript, dan Tailwind CSS dengan header, hero section, grid konten, serta footer yang estetik.",
//   });
//   console.log(response.text);
// }

// await main();

// panggil si appnya disini
const port = 3000;
app.listen(port, () => {
  console.log("I Love You", port);
});
