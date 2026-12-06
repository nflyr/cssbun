///
/// Updated: 20261206-1734 UTC
/// Agent/Model: Copilot / configured model
/// Serve the read-only repository implementation planner with Bun.
///

export const REFRESH_INTERVAL_MS = 5000;
const HOST = "127.0.0.1";
const PORT = 8001;
export const PLANNER_LANES = ["unplanned", "scheduled", "implementing", "completed"] as const;
const COMPLETION_STATUSES = ["implemented", "deleted", "replaced"] as const;
const PLANNER_PATH = `${import.meta.dir}/../docs/spec/planner.json`;

export type PlannerLane = (typeof PLANNER_LANES)[number];
export type CompletionStatus = (typeof COMPLETION_STATUSES)[number];

export interface PlannerEntry {
   feature: string;
   title: string;
   timestamp: string;
   status?: CompletionStatus;
}

export type Planner = Record<PlannerLane, PlannerEntry[]>;

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

const parseEntry = (value: unknown, lane: PlannerLane, index: number): PlannerEntry => {
   if (!isObject(value)) throw new Error(`${lane}[${index}] must be an object`);

   for (const field of ["feature", "title", "timestamp"] as const) {
      if (typeof value[field] !== "string" || value[field].length === 0) {
         throw new Error(`${lane}[${index}].${field} must be a non-empty string`);
      }
   }
   if (!/^\d{3}-\d{3}$/.test(value.feature as string)) {
      throw new Error(`${lane}[${index}].feature must use the NNN-NNN format`);
   }
   if (Number.isNaN(Date.parse(value.timestamp as string))) {
      throw new Error(`${lane}[${index}].timestamp must be a valid date`);
   }

   const status = value.status;
   if (status !== undefined && !COMPLETION_STATUSES.includes(status as CompletionStatus)) {
      throw new Error(`${lane}[${index}].status must be implemented, deleted, or replaced`);
   }
   if (lane === "completed" && status === undefined) {
      throw new Error(`${lane}[${index}].status is required`);
   }

   return {
      feature: value.feature as string,
      title: value.title as string,
      timestamp: value.timestamp as string,
      ...(status === undefined ? {} : { status: status as CompletionStatus }),
   };
};

export const parsePlanner = (text: string): Planner => {
   let source: unknown;
   try {
      source = JSON.parse(text);
   } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(`Planner JSON is malformed: ${detail}`);
   }
   if (!isObject(source)) throw new Error("Planner JSON must contain an object");

   const planner = {} as Planner;
   for (const lane of PLANNER_LANES) {
      const entries = source[lane];
      if (!Array.isArray(entries)) throw new Error(`Planner field ${lane} must be an array`);
      planner[lane] = entries.map((entry, index) => parseEntry(entry, lane, index));
   }
   return planner;
};

export const loadPlanner = async (plannerPath = PLANNER_PATH): Promise<Planner> => {
   let text: string;
   try {
      text = await Bun.file(plannerPath).text();
   } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(`Unable to read planner at ${plannerPath}: ${detail}`);
   }
   return parsePlanner(text);
};

export const escapeHtml = (value: string): string =>
   value.replace(
      /[&<>"']/g,
      (character) =>
         ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
         })[character] as string,
   );

const renderEntry = (entry: PlannerEntry): string => `
        <article class="feature">
          <p class="feature-reference">${escapeHtml(entry.feature)}</p>
          <h2>${escapeHtml(entry.title)}</h2>
          <time datetime="${escapeHtml(entry.timestamp)}">${escapeHtml(entry.timestamp)}</time>
          ${entry.status ? `<span class="status status-${entry.status}">${escapeHtml(entry.status)}</span>` : ""}
        </article>`;

const renderLane = (planner: Planner, lane: PlannerLane): string => {
   const entries =
      lane === "completed" ? [...planner[lane]].sort((left, right) => Date.parse(right.timestamp) - Date.parse(left.timestamp)) : planner[lane];
   return `
      <section class="lane lane-${lane}">
        <header>
          <h1>${lane}</h1>
          <span>${entries.length}</span>
        </header>
        <div class="features">
          ${entries.length > 0 ? entries.map(renderEntry).join("") : '<p class="empty">No Features</p>'}
        </div>
      </section>`;
};

export const renderBoard = (planner: Planner): string => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Feature Planner</title>
  <style>
    :root { color-scheme: light dark; font-family: system-ui, sans-serif; }
    * { box-sizing: border-box; }
    html, body { height: 100%; }
    body { margin: 0; background: #10151f; color: #eef2f7; overflow: hidden; }
    .board { display: grid; grid-template-columns: repeat(4, minmax(240px, 1fr)); gap: 1rem; height: 100vh; min-height: 0; padding: 1rem; }
    .lane { display: flex; flex-direction: column; min-width: 0; min-height: 0; border: 1px solid #344054; border-radius: .75rem; background: #171e2b; overflow: hidden; }
    .lane > header { display: flex; align-items: center; justify-content: space-between; padding: .9rem 1rem; border-bottom: 1px solid #344054; background: #202a3b; }
    .lane h1 { margin: 0; font-size: .8rem; text-transform: uppercase; letter-spacing: .08em; }
    .lane-unplanned h1 { color: #60a5fa; }
    .lane-scheduled h1 { color: #fb923c; }
    .lane-implementing h1 { color: #f87171; }
    .lane-completed h1 { color: #4ade80; }
    .lane > header span { min-width: 1.5rem; padding: .15rem .4rem; border-radius: 999px; background: #344054; text-align: center; font-size: .8rem; }
    .features { display: flex; flex: 1; min-height: 0; flex-direction: column; gap: .75rem; padding: .75rem; overflow-y: auto; scrollbar-gutter: stable; }
    .feature { padding: .85rem; border: 1px solid #3b4658; border-radius: .55rem; background: #111827; }
    .feature-reference { margin: 0 0 .35rem; color: #7dd3fc; font: 700 .8rem ui-monospace, monospace; }
    .feature h2 { margin: 0; font-size: .95rem; line-height: 1.35; overflow-wrap: anywhere; }
    .feature time { display: block; margin-top: .7rem; color: #aeb8c8; font-size: .72rem; }
    .status { display: inline-block; margin-top: .65rem; padding: .2rem .45rem; border-radius: .35rem; background: #24364b; font-size: .7rem; font-weight: 700; text-transform: uppercase; }
    .status-implemented { color: #86efac; }
    .status-replaced { color: #fcd34d; }
    .status-deleted { color: #fca5a5; }
    .empty { margin: 1rem 0; color: #8995a8; text-align: center; font-style: italic; }
    @media (max-width: 980px) {
      body { overflow: auto; }
      .board { grid-template-columns: 1fr; height: auto; min-height: 100vh; }
      .lane { min-height: 20rem; }
    }
  </style>
</head>
<body>
  <main class="board">
${PLANNER_LANES.map((lane) => renderLane(planner, lane)).join("")}
  </main>
  <script>
    window.setTimeout(() => window.location.assign("/"), ${REFRESH_INTERVAL_MS});
  </script>
</body>
</html>`;

const renderError = (message: string): string => `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Planner error</title></head>
<body style="font-family:system-ui,sans-serif;padding:2rem"><h1>Planner unavailable</h1><pre>${escapeHtml(message)}</pre></body>
</html>`;

const send = (status: number, body: string, method: string): Response => {
   const headers = new Headers({
      "Content-Type": "text/html; charset=utf-8",
      "Content-Length": new Blob([body]).size.toString(),
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
   });
   if (status === 405) headers.set("Allow", "GET, HEAD");
   return new Response(method === "HEAD" ? null : body, { status, headers });
};

export const createPlannerServer = (plannerPath = PLANNER_PATH): Bun.Server<undefined> =>
   Bun.serve({
      hostname: HOST,
      port: PORT,
      fetch: (request) => handleRequest(request, plannerPath),
   });

const handleRequest = async (request: Request, plannerPath: string): Promise<Response> => {
   const method = request.method;
   const pathname = new URL(request.url).pathname;
   if (pathname !== "/") {
      return send(404, renderError(`Route not found: ${pathname}`), method);
   }
   if (method !== "GET" && method !== "HEAD") {
      return send(405, renderError(`Method not allowed: ${method}`), method);
   }

   try {
      const planner = await loadPlanner(plannerPath);
      return send(200, renderBoard(planner), method);
   } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      console.error(`Planner request failed: ${detail}`);
      return send(500, renderError(detail), method);
   }
};

export const startPlannerServer = (): Bun.Server<undefined> => {
   const server = createPlannerServer();
   console.log(`Planner board listening at http://${HOST}:${PORT}`);
   return server;
};

if (import.meta.main) startPlannerServer();
