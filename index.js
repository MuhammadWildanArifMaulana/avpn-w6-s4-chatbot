// async function main() {
//   const response = await ai.models.generateContent({
//     model: "gemini-2.5-flash",
//     contents:
//       "Buatkan website responsif modern menggunakan HTML, CSS, JavaScript, dan Tailwind CSS dengan header, hero section, grid konten, serta footer yang estetik.",
//   });
//   console.log(response.text);
// }
// await main();

import { GoogleGenAI } from "@google/genai";

import "dotenv/config";

import express from "express";
import multer from "multer";
import fs from "fs/promises";
import cors from "cors";
import { log } from "console";

const app = express();
const upload = multer();
const ai = new GoogleGenAI({});

// inisialisasi model ai
const geminiModels = {
  text: "gemini-2.5-flash-lite",
  chat: "gemini-2.5-pro",
  image: "gemini-2.5-flash",
  audio: "gemini-2.5-flash",
  document: "gemini-2.5-flash-lite",
};

// inisialisasi apk backend/server
app.use(cors()); //use ini panggil/bikin middleware
// app.use(()=> {}); //kalau ini pakai middleware sendiri
app.use(express.json()); //ini untuk memperbolehkan kita menggunakan 'Content-Type: application/json' di header

app.use(express.static('static')); //ketika diakses di http://localhost:[PORT]


// inisialisasi route-nya
// .get() .post() .put() .patch() .delete() ->yang paling umum dipakai
// .options() -> jarang dipakai karena ini lebih ke preflight (untuk CORS umumnya)

app.post("/generate-text", async (req, res) => {
  // handle bagaimana request diterima user
  const { body } = req; //object destructuring

  // guard clause -> satpam
  if (!body) {
    // jika body nya tidak ada isinya
    res.status(400).json({ message: "Tidak ada payload yang dikirim!" });
    return; //keluar lebih awal dari handler
  }
  // satpam untuk cek tipe data dari body-nya
  // req.body = [] // typeof -> object; Array.isArray(isi) //true
  // req.body = {} // typeof -> object; Array.isArray(isi) //false
  if (typeof body !== "object") {
    res.status(400).json({ message: "Tipe payload-nya tidak sesuai" });
    return; //keluar lebih awal dari handler
  }

  const { message } = body;

  if (!message || typeof message !== "string") {
    res
      .status(400)
      .json({ message: "Pesan tidak ada atau formatnya tidak sesuai" });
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

app.post("/chat", async (req, res) => {
  const { conversation } = req.body;

  // guard 1 - cek conversation-nya itu array atau bukan
  if (!conversation || !Array.isArray(conversation)) {
    res.status(400).json({
      success: false,
      data: null,
      message: "Percakapan tidak valid!",
    });
  }

  // guard 2 - cek integritas datanya
  let dataIsValid = false; //semantic

  conversation.forEach((item) => {
    if (!item) {
      dataIsValid = true;
    } else if (typeof item !== "object") {
      dataIsValid = true;
    } else if (!item.role || !item.message) {
      dataIsValid = true;
    }
  });

  if (dataIsValid) {
    return res.status(400).json({
      success: false,
      data: null,
      message: "Ada data yang invalid pada percakapan yang dikirim",
    });
  }

  // Mapping
  const contents = conversation.map((item) => {
    return {
      role: item.role,
      parts: [{ text: item.message }],
    };
  });

  try {
    const aiResponse = await ai.models.generateContent({
      model: geminiModels.chat,
      contents, //object property shorthand
    });

    return res.status(200).json({
      success: true,
      data: aiResponse.text,
      message: null,
    });
  } catch (e) {
    console.log({ e });
    return res.status(e.code || 500).json({
      success: false,
      data: null,
      message: e.message,
    });
  }
});

// panggil si appnya disini
const port = 3000;
app.listen(port, () => {
  console.log("I Love You", port);
});
