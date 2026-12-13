import { http, HttpResponse, delay } from "msw";

let serverVersion = 1;
export const handlers = [
  http.post("/api/mutations", async ({ request }) => {
    const body = await request.json();
    await delay(450);
    const mode = new URLSearchParams(window.location.search).get("mockError");
    if (mode === "500") return HttpResponse.json({ message: "Simulated server error" }, { status: 500 });
    if (mode === "409" || (body.entity?.version && body.entity.version < serverVersion)) {
      return HttpResponse.json({ version: serverVersion, title: "Server copy" }, { status: 409 });
    }
    serverVersion += 1;
    return HttpResponse.json({ ok: true, version: serverVersion });
  }),
];
