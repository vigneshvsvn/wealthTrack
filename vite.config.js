import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const netlifyFunctionDevServer = () => ({
  name: "netlify-function-dev-server",
  configureServer(server) {
    server.middlewares.use(
      "/.netlify/functions/gemini",
      async (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.setHeader("Content-Type", "application/json");
          res.end(
            JSON.stringify({
              message: "Method not allowed.",
            })
          );
          return;
        }

        try {
          const chunks = [];

          for await (const chunk of req) {
            chunks.push(chunk);
          }

          const body = Buffer.concat(chunks).toString("utf8");
          const request = new Request(
            "http://localhost/.netlify/functions/gemini",
            {
              method: req.method,
              headers: req.headers,
              body,
            }
          );

          const { default: geminiHandler } = await import(
            "./src/netlify/functions/gemini.mjs"
          );

          const response = await geminiHandler(request);
          const responseBody = await response.text();

          res.statusCode = response.status;
          response.headers.forEach((value, key) => {
            res.setHeader(key, value);
          });
          res.end(responseBody);
        } catch (error) {
          console.error("Local Gemini function error:", error);

          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(
            JSON.stringify({
              message: "Unable to run local AI function.",
            })
          );
        }
      }
    );
  },
});

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
  process.env.GEMINI_MODEL = env.GEMINI_MODEL;

  return {
    plugins: [react(), tailwindcss(), netlifyFunctionDevServer()],
    server: {
      watch: {
        ignored: ["**/db.json"],
      },
    },
  };
})
