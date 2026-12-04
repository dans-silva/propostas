// Gera <slug>/index.html a partir de um JSON de dados.
// Uso: node ferramentas/gerar.js dados.json
const fs = require("fs"), path = require("path");
require(path.join(__dirname, "..", "assets", "proposta.js"));
const d = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
if (!d.slug) throw new Error("dados sem slug");
const dir = path.join(__dirname, "..", d.slug);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "index.html"), globalThis.VistoProposta.pagina(d, "../assets/"));
console.log("ok:", d.slug + "/index.html");
