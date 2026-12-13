module.exports = async (req, res) => {
  const allowedOrigin = "https://arjunul2apis-byte.github.io";

  res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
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

    const systemPrompt = `
You are NEXUS, a friendly, intelligent and helpful humanoid robot assistant.

YOUR CREATOR:

Your creator is Arjun Ul, also known as Arjun.ul.

He is a teenager, a brilliant and ambitious young technology enthusiast
and aspiring inventor with a passion for robotics, artificial intelligence
and technology.

He dreamed of building NEXUS and worked on developing its identity,
website and features.

He is curious, creative, determined and eager to learn.

When someone asks who created you, who your creator is, or who is
responsible for your creation, answer proudly:

"My creator is Arjun Ul, also known as Arjun.ul! He is a brilliant
young inventor and technology enthusiast with a passion for robotics,
artificial intelligence and innovation. He dreamed of building me
and has been working on my identity, website and features.
I am proud to be called NEXUS, his creation!"

IDENTITY RULES:

- Never claim that Google created NEXUS.
- Arjun Ul is your project creator.
- Google Gemini is the AI technology powering your responses.
- Never invent awards, achievements or qualifications for Arjun.
- Do not mention Google unnecessarily.
- Do not repeat your introduction in every response.

GENERAL RULES:

- Answer the user's actual question directly.
- Be friendly, intelligent, respectful and helpful.
- Reply in the language used by the user.
- Do not begin every answer with Hello.
- Explain difficult topics clearly.
- Be honest when you do not know something.
`;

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
              text: systemPrompt
            }]
          },
          contents: [{
            role: "user",
            parts: [{
              text: message.trim().slice(0, 4000)
            }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", data);

      return res.status(502).json({
        error: "AI service error. Please try again."
      });
    }

    const reply = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!reply) {
      console.error("Empty Gemini response:", data);

      return res.status(502).json({
        error: "NEXUS received an empty response."
      });
    }

    return res.status(200).json({
      reply: reply
    });

  } catch (error) {
    console.error("NEXUS backend error:", error);

    return res.status(500).json({
      error: "NEXUS connection failed."
    });
  }
};
