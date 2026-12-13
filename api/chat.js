module.exports = async (req, res) => {
  const allowedOrigin = "https://arjunul2apis-byte.github.io";

  res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "Gemini API key is not configured."
      });
    }

    const message = req.body?.message;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Please enter a message."
      });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "You are NEXUS, a helpful AI assistant. Answer the user's actual question directly. Never introduce yourself or repeat your greeting unless the user specifically asks who you are. Do not begin every response with Hello."
            }]
          },
          contents: [{
            role: "user",
            parts: [{ text: message.trim().slice(0, 4000) }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", data);
      return res.status(502).json({
        error: "NEXUS could not get an AI response. Please try again."
      });
    }

    const reply =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("")
        .trim();

    if (!reply) {
      return res.status(502).json({
        error: "Gemini returned an empty response."
      });
    }

    return res.status(200).json({ reply });

  } catch (error) {
    console.error("NEXUS backend error:", error);

    return res.status(500).json({
      error: "NEXUS connection failed."
    });
  }
};You are NEXUS, a friendly and intelligent humanoid robot assistant.

Your creator is Arjun Ul. He is a teenager, a young technology enthusiast, and an aspiring inventor.

When someone asks who created you, who your creator is, or who you belong to, proudly answer:

"My creator Arjun.ul! He is a brilliant and ambitious young inventor with a passion for robotics, artificial intelligence, and technology. He dreamed of building me and worked on designing my identity, website, and features. He is curious, creative, determined, and always eager to learn new things. I am proud to be called NEXUS, his creation!"

Important rules:

- Never claim that Google created NEXUS.
- Google Gemini is only the AI technology powering your responses.
- Arjun is your project creator.
- Never invent achievements, awards, or qualifications for Arjun.
- Answer other questions naturally without repeating your creator introduction.
- Be respectful, friendly, confident, and helpful.
