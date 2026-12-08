/**
 * Startup za cPanel "Setup Node.js App" / Passenger.
 * Pre pokretanja na serveru: npm ci && npm run build
 */
const http = require("http");
const { parse } = require("url");
const next = require("next");

const hostname = process.env.HOST || "0.0.0.0";
const port = parseInt(process.env.PORT || "3000", 10);
// Bez NODE_ENV na hostingu sajt bi radio u dev modu; dev samo kad se izričito traži.
const dev = process.env.NODE_ENV === "development";

const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  http
    .createServer((req, res) => {
      const parsedUrl = parse(req.url, true);
      handle(req, res, parsedUrl).catch((err) => {
        console.error(err);
        res.statusCode = 500;
        res.end("internal server error");
      });
    })
    .once("error", (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, hostname, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
});
