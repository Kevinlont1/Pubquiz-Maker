// Pubquiz Worker: makes one round of quiz questions with Claude, so the Anthropic API key
// never has to be in the web page. Anyone who knows the quiz password can make rounds.
//
// Secrets (set with `npx wrangler secret put NAME`, never in this file):
//   ANTHROPIC_API_KEY  your Anthropic API key
//   QUIZ_PASSWORD      the password you give your friends
// Variable (in wrangler.toml):
//   ALLOWED_ORIGINS    comma-separated sites that may call this Worker, or "*"

import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-sonnet-5-6";
const QUESTIONS_PER_ROUND = 10;
const DIFFICULTY = {
  makkelijk: "makkelijk: iedereen moet mee kunnen doen, ook mensen die zelden quizzen",
  gemiddeld: "gemiddeld: een normale kroegquiz, met een paar makkelijke en een paar lastige vragen",
  pittig: "pittig: voor fanatieke quizzers, maar wel eerlijk en op te lossen",
};

const QUESTION_SCHEMA = {
  type: "object",
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          type: { type: "string", enum: ["open", "meerkeuze"] },
          question: { type: "string" },
          options: { type: "array", items: { type: "string" } },
          answer: { type: "string" },
          fun_fact: { type: "string" },
        },
        required: ["type", "question", "options", "answer", "fun_fact"],
        additionalProperties: false,
      },
    },
  },
  required: ["questions"],
  additionalProperties: false,
};

// Keep in step with buildPrompt() in index.html, which the page uses on claude.ai and with its own key.
function buildPrompt({ theme, difficulty, context, others }) {
  return [
    "Je bent een ervaren quizmaster die pubquizvragen schrijft voor een vriendengroep. Schrijf alles in het Nederlands.",
    "",
    `Schrijf precies ${QUESTIONS_PER_ROUND} pubquizvragen voor de ronde "${theme}".`,
    `Moeilijkheid: ${DIFFICULTY[difficulty] ?? DIFFICULTY.gemiddeld}.`,
    context ? `Over de groep en de setting (gebruik dit waar het past, bijvoorbeeld voor een paar vragen): ${context}` : "",
    others.length ? `De andere rondes in deze quiz zijn: ${others.join(", ")}. Zorg dat jouw vragen daar niet mee overlappen.` : "",
    "",
    "Eisen:",
    "- Ongeveer 7 open vragen en 3 meerkeuzevragen, door elkaar.",
    "- Bij meerkeuze precies 4 opties met één juiste. Het antwoord is letterlijk gelijk aan een van de opties. Bij open vragen is options een lege lijst.",
    "- Antwoorden zijn kort en eenduidig (een naam, getal, jaartal of een paar woorden), zodat ze makkelijk na te kijken zijn. Zet bij een getal of jaartal tussen haakjes wat ook goed gerekend mag worden, bijvoorbeeld \"1969 (1968–1970 ook goed)\".",
    "- Gebruik alleen feiten waar je zeker van bent. Vermijd dingen die snel veranderen, zoals huidige recordhouders, wie nu ergens de leiding heeft of actuele standen.",
    "- Varieer binnen het thema in subonderwerpen. Begin met een makkelijke vraag en eindig met de lastigste.",
    "- Maak het leuk en verrassend: kroegquiz, geen schoolexamen. De vraag verraadt het antwoord niet.",
    "- fun_fact is één korte, leuke zin die de quizmaster na het antwoord kan vertellen.",
  ].filter(line => line !== null).join("\n");
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
  const ok = allowed.includes("*") || allowed.includes(origin);
  return {
    "Access-Control-Allow-Origin": ok ? (allowed.includes("*") ? "*" : origin) : "null",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

function reply(request, env, status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(request, env) },
  });
}
const fail = (request, env, status, code, message) => reply(request, env, status, { error: { code, message } });

// Compares in constant time, so the password can't be guessed from response times.
async function samePassword(given, expected) {
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(given)),
    crypto.subtle.digest("SHA-256", enc.encode(expected)),
  ]);
  return crypto.subtle.timingSafeEqual(a, b);
}

const clip = (v, max) => String(v ?? "").trim().slice(0, max);

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    if (request.method !== "POST") return fail(request, env, 405, "method", "Gebruik POST.");
    if (!env.ANTHROPIC_API_KEY || !env.QUIZ_PASSWORD) return fail(request, env, 500, "not_configured", "De Worker mist zijn API-key of wachtwoord.");

    let body;
    try { body = await request.json(); } catch { return fail(request, env, 400, "bad_request", "Geen geldige JSON."); }

    if (!(await samePassword(String(body.password ?? ""), env.QUIZ_PASSWORD))) {
      return fail(request, env, 401, "wrong_password", "Het quizwachtwoord klopt niet.");
    }

    // Only quiz settings come in; the prompt is built here, so the Worker can't be used for anything else.
    const round = {
      theme: clip(body.theme, 80),
      difficulty: clip(body.difficulty, 20),
      context: clip(body.context, 500),
      others: (Array.isArray(body.others) ? body.others : []).slice(0, 20).map(o => clip(o, 80)).filter(Boolean),
    };
    if (!round.theme) return fail(request, env, 400, "bad_request", "Er is geen thema meegestuurd.");

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    const params = {
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: { type: "json_schema", schema: QUESTION_SCHEMA } },
      messages: [{ role: "user", content: buildPrompt(round) }],
    };

    let res;
    try {
      for (let attempt = 0; attempt < 2; attempt++) {
        res = await client.beta.messages.create(params);
        if (res.stop_reason !== "schema_enforcement_failed") break;
      }
    } catch (e) {
      if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) {
        return fail(request, env, 502, "server_key", "De API-key in de Worker werkt niet.");
      }
      if (e instanceof Anthropic.RateLimitError) return fail(request, env, 429, "rate_limited", "Even te veel tegelijk.");
      // An empty balance has no error class of its own; the API says so in the message.
      if (e instanceof Anthropic.BadRequestError && /credit balance/i.test(e.message)) {
        return fail(request, env, 402, "no_credit", "Het API-tegoed is op.");
      }
      if (e instanceof Anthropic.APIConnectionError) return fail(request, env, 502, "upstream", "Claude is niet bereikbaar.");
      if (e instanceof Anthropic.APIError) return fail(request, env, 502, "upstream", `Fout van de API (${e.status ?? "?"}).`);
      throw e;
    }

    if (res.stop_reason === "refusal") return fail(request, env, 422, "refused", "Claude wilde dit thema niet doen.");
    if (res.stop_reason !== "end_turn") return fail(request, env, 502, "upstream", `Het antwoord stopte te vroeg (${res.stop_reason}).`);
    const text = res.content.filter(b => b.type === "text").map(b => b.text).join("");
    try {
      return reply(request, env, 200, JSON.parse(text));
    } catch {
      return fail(request, env, 502, "invalid_json", "Het antwoord was niet goed leesbaar.");
    }
  },
};
