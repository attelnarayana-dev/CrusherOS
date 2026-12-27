import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      status: 200,
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const apiKey = Deno.env.get("OPENAI_API_KEY");

    if (!apiKey) {
      return jsonResponse(
        { error: "OPENAI_API_KEY is not configured." },
        500,
      );
    }

    const incoming = await req.formData();
    const audio = incoming.get("file");

    if (!(audio instanceof File)) {
      return jsonResponse(
        { error: "Audio file is required." },
        400,
      );
    }

    const form = new FormData();

    form.append(
      "file",
      audio,
      audio.name || "voice.webm",
    );

    form.append(
      "model",
      "gpt-4o-mini-transcribe",
    );

    form.append(
      "language",
      "te",
    );

    const response = await fetch(
      "https://api.openai.com/v1/audio/transcriptions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
        body: form,
      },
    );

    const result = await response.json();

    if (!response.ok) {
      console.error(result);

      return jsonResponse(
        { error: "Voice transcription failed." },
        response.status,
      );
    }

    return jsonResponse({
      text: String(result?.text || "").trim(),
    });
  } catch (error) {
    console.error(error);

    return jsonResponse(
      { error: "Voice transcription failed." },
      500,
    );
  }
});
