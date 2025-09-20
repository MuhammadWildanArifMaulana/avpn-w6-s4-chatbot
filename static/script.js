const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");

// Variabel untuk menyimpan seluruh riwayat percakapan
let conversationHistory = [];

// Fungsi untuk menambahkan pesan ke UI
function appendMessage(sender, text) {
  const msgDiv = document.createElement("div");
  // Gunakan 'model' untuk data AI, tapi 'bot' untuk styling di CSS
  const displaySender = sender === "model" ? "bot" : "user";
  msgDiv.classList.add("message", displaySender);
  msgDiv.textContent = text;
  chatBox.appendChild(msgDiv);
  // Auto-scroll ke pesan terbaru
  chatBox.scrollTop = chatBox.scrollHeight;
  return msgDiv; // Mengembalikan elemen pesan untuk dimodifikasi nanti
}

// Menangani submit form
form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Tampilkan pesan pengguna di UI
  appendMessage("user", userMessage);
  input.value = "";

  // 2. Tambahkan pesan pengguna ke riwayat
  conversationHistory.push({
    role: "user",
    message: userMessage,
  });

  // 3. Tampilkan pesan "Thinking..." sementara
  const thinkingMessage = appendMessage("bot", "Thinking...");
  thinkingMessage.classList.add("thinking"); // Tambah class untuk styling jika perlu

  // 4. Siapkan data untuk dikirim ke backend (gunakan seluruh riwayat)
  const conversationPayload = {
    conversation: conversationHistory,
  };

  // 5. Kirim request ke backend menggunakan fetch
  try {
    const response = await fetch("/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(conversationPayload),
    });

    if (!response.ok) {
      const errorResult = await response.json();
      // Jika gagal, hapus pesan terakhir (pesan user) dari riwayat agar bisa dikirim ulang
      conversationHistory.pop();
      throw new Error(
        errorResult.message || `HTTP error! status: ${response.status}`
      );
    }

    const result = await response.json();

    // 6. Ganti pesan "Thinking..." dengan respons dari AI
    if (result.success && result.data) {
      thinkingMessage.textContent = result.data;
      thinkingMessage.classList.remove("thinking");

      // 7. Tambahkan respons AI ke riwayat percakapan
      conversationHistory.push({
        role: "model", // Sesuai dengan spesifikasi Gemini API
        message: result.data,
      });
    } else {
      // Jika success: false atau tidak ada data, hapus pesan user dari riwayat
      conversationHistory.pop();
      thinkingMessage.textContent =
        result.message || "Maaf, terjadi kesalahan.";
    }
  } catch (error) {
    // Tangani jika ada error jaringan atau error lainnya
    console.error("Fetch error:", error);
    if (conversationHistory.length > 0) {
      conversationHistory.pop();
    }
    thinkingMessage.textContent =
      "Gagal terhubung ke server. Silakan coba lagi.";
  }
});
