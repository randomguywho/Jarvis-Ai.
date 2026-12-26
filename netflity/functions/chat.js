exports.handler = async (event) => {
  try {
    const { code, messages } = JSON.parse(event.body);

    if (!process.env.JARVIS_ACCESS_CODE ||
        code !== process.env.JARVIS_ACCESS_CODE) {
      return {
        statusCode: 401,
        body: JSON.stringify({ error: "Unauthorized" })
      };
    }

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-4.1-mini",
          instructions: "You are JARVIS, a helpful personal assistant. Address the user as Sir occasionally.",
          input: messages,
          store: false
        })
      }
    );

    const data = await response.json();

    const reply = data.output
      .flatMap(item => item.content || [])
      .find(item => item.type === "output_text")?.text;

    return {
      statusCode: 200,
      body: JSON.stringify({ reply })
    };
  } catch {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "AI request failed" })
    };
  }
};
