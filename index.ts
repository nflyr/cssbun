///
/// Updated: 20261206-1742
/// Agent/Model: Copilot SDK / MAI Code 2
/// Serve the cssbun demos and browser bundle for the TypeScript tree component.
///

const treeBuild = await Bun.build({
   entrypoints: ["./src/component/tree/index.ts"],
   target: "browser",
   format: "esm",
   jsx: {
      runtime: "automatic",
      importSource: "@nflyr/js-vanilla",
      development: Bun.env.NODE_ENV === "development",
   },
});

if (!treeBuild.success || !treeBuild.outputs[0]) {
   throw new AggregateError(treeBuild.logs, "Unable to build the tree component");
}

const treeBrowserModule = await treeBuild.outputs[0].text();

const server = Bun.serve({
   port: 8020,
   routes: {
      // For now, all goes to demos
      "/": Response.redirect("/demo/index.html"),

      "/demo/*": { dir: "./demo" },

      "/src/component/tree/tree.js": () =>
         new Response(treeBrowserModule, {
            headers: { "Content-Type": "text/javascript; charset=utf-8" },
         }),

      "/src/*": { dir: "./src" },

      /** BELLOW ARE ONLY DUMMY SAMPLES   */

      // Static routes
      "/api/status": new Response("OK, API to implement."),

      // Dynamic routes
      "/users/:id": (req) => {
         return new Response(`Hello User ${req.params.id}!`);
      },

      // Per-HTTP method handlers
      "/api/posts": {
         GET: () => new Response("List posts"),
         POST: async (req) => {
            const body = await req.json();
            return Response.json({ created: true, ...body });
         },
      },

      // Wildcard route for all routes that start with "/api/" and aren't otherwise matched
      "/api/*": Response.json({ message: "Not found" }, { status: 404 }),

      // Redirect from /blog/hello to /blog/hello/world
      "/blog/hello": Response.redirect("/blog/hello/world"),

      // Serve a file by lazily loading it into memory
      "/favicon.ico": Bun.file("./favicon.ico"),
   },

   // (optional) fallback for unmatched routes:
   // Required if Bun's version < 1.2.3
   fetch(req) {
      return new Response("Not Found", { status: 404 });
   },
});

console.log(`Server running at ${server.url}`);
console.log(`For demos go to ${server.url}demo/`);
