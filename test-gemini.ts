import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

async function run() {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: "Hello" }] }]
      }),
    });
    console.log("status:", response.status);
    const data = await response.json();
    console.log(data);
  } catch (err) {
    console.error("failed:", err);
  }
}

run();
