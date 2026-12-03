import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const dist = resolve(root, "dist");
const apiAddress = process.env.FORM_API_URL?.trim();
let apiUrl = "";
if (apiAddress) {
  if (!URL.canParse(apiAddress)) throw new Error("FORM_API_URL não é uma URL válida.");
  const parsed = new URL(apiAddress);
  const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname);
  const usesAllowedProtocol = parsed.protocol === "https:" || (isLocal && parsed.protocol === "http:");
  if (!usesAllowedProtocol || parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error("FORM_API_URL deve ser uma URL HTTPS sem credenciais, parâmetros ou fragmento.");
  }
  apiUrl = parsed.href.replace(/\/+$/, "");
}

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

await cp(resolve(root, "index.html"), resolve(dist, "index.html"));
await cp(resolve(root, "styles.css"), resolve(dist, "styles.css"));
await cp(resolve(root, "src"), resolve(dist, "src"), { recursive: true });

if (apiUrl) {
  const configPath = resolve(dist, "src", "config.js");
  const config = await readFile(configPath, "utf8");
  await writeFile(configPath, config.replace('"__FORM_API_URL__"', () => JSON.stringify(apiUrl)), "utf8");
}

console.log("Build estático gerado em dist/");
