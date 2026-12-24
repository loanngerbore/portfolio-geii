import { createHash } from "node:crypto";
import { createWriteStream, existsSync } from "node:fs";
import { rename, rm } from "node:fs/promises";
import { pipeline } from "node:stream/promises";

const file = "CyberCV_Loann_Gerbore.mp4";
const dest = "public/v2/cybercv/" + file;
const url = "https://github.com/loanngerbore/portfolio-geii/releases/download/cybercv-v1/" + file;
const expected = "8602d8884c3da98a458cf91d3f0ea9d2022e97210e69cc2485bccb3cb1a8b7d3";

if (!process.env.VITE_CYBERCV_URL && !existsSync(dest)) {
  const temp = dest + ".part";
  try {
    console.log("Téléchargement du CyberCV original…");
    const response = await fetch(url);
    if (!response.ok || !response.body) throw new Error("CyberCV indisponible (HTTP " + response.status + ")");
    const hash = createHash("sha256");
    await pipeline(response.body, async function* (chunks) {
      for await (const chunk of chunks) {
        hash.update(chunk);
        yield chunk;
      }
    }, createWriteStream(temp));
    if (hash.digest("hex") !== expected) throw new Error("Le CyberCV téléchargé est incomplet ou modifié.");
    await rename(temp, dest);
  } finally {
    await rm(temp, { force: true });
  }
}
