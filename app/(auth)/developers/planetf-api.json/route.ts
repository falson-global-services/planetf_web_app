import { ACCOUNT, BASE, COLLECT, Example, MORE, PINS, SELL, Service, WEBHOOK } from "@/components/developers/content";

// Made once, when the site is built, from the same guides as the page, so the two always match
export const dynamic = "force-static";

const request = ({ title, path, body, answer }: Example) => {
  const sent = {
    method: "POST",
    header: [{ key: "Content-Type", value: "application/json" }],
    body: { mode: "raw", raw: JSON.stringify(body, null, 2), options: { raw: { language: "json" } } },
    url: { raw: `{{base_url}}${path}`, host: ["{{base_url}}"], path: path.slice(1).split("/") },
  };
  return {
    name: title,
    request: sent,
    response: [
      { name: "Example answer", originalRequest: sent, status: "OK", code: 200, _postman_previewlanguage: "json", header: [{ key: "Content-Type", value: "application/json" }], body: JSON.stringify(answer, null, 2) },
    ],
  };
};

const folder = (s: Service) => ({
  name: s.title,
  description: [
    s.intro,
    s.steps.map((t, i) => `${i + 1}. ${t}`).join("\n"),
    `**What to send**\n\n${s.fields.map((f) => `- \`${f.name}\`${f.optional ? " (optional)" : ""}: ${f.text}`).join("\n")}`,
    s.notes ? `**Good to know**\n\n${s.notes.map((n) => `- ${n}`).join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n"),
  item: s.examples.map(request),
});

export const GET = () =>
  Response.json(
    {
      info: {
        name: "PlanetF API",
        description:
          "Before you start: open the Variables tab of this collection, and put your PlanetF API key in the current value of api_key. Don't share the collection after that.\n\nThere is no test mode. Every request to /pay is a real order, paid from your PlanetF wallet. Start with Your balance.\n\nThe full guide: https://www.planetf.ng/developers",
        schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
      },
      auth: {
        type: "apikey",
        apikey: [
          { key: "key", value: "Authorization", type: "string" },
          { key: "value", value: "{{api_key}}", type: "string" },
          { key: "in", value: "header", type: "string" },
        ],
      },
      variable: [
        { key: "base_url", value: BASE, type: "string" },
        { key: "api_key", value: "", type: "secret" },
      ],
      item: [...ACCOUNT.slice(0, 1), ...SELL, ...PINS, ...MORE, ...COLLECT, ...ACCOUNT.slice(1)].map(folder).concat({ name: "Webhooks", description: "Tell us where to send the final result of your orders.", item: [request(WEBHOOK)] }),
    },
    { headers: { "Content-Disposition": 'attachment; filename="planetf.postman_collection.json"' } }
  );
