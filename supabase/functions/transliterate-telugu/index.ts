import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const body = await req.json();
    const text = String(body?.text || "").trim();

    if (!text) {
      return new Response(
        JSON.stringify({
          original: "",
          telugu: "",
        }),
        {
          status: 200,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const googleUrl =
      "https://inputtools.google.com/request" +
      "?text=" +
      encodeURIComponent(text) +
      "&itc=te-t-i0-und&num=1";

    const response = await fetch(googleUrl);

    if (!response.ok) {
      throw new Error(
        `Google Input Tools returned ${response.status}`
      );
    }

    const result = await response.json();

    const telugu =
      result?.[1]?.[0]?.[1]?.[0] || text;

    return new Response(
      JSON.stringify({
        original: text,
        telugu,
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("TRANSLITERATION ERROR:", error);

    return new Response(
      JSON.stringify({
        error: "Transliteration failed",
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
