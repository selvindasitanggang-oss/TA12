import { mkdir, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const target = await (
  await fetch("http://127.0.0.1:9333/json/new?about:blank", { method: "PUT" })
).json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener("open", resolve, { once: true });
  socket.addEventListener("error", reject, { once: true });
});

let nextId = 0;
const pending = new Map();
socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  const handler = pending.get(message.id);
  if (handler) {
    pending.delete(message.id);
    handler(message);
  }
});

function cdp(method, params = {}) {
  const id = ++nextId;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => {
    pending.set(id, (message) =>
      message.error ? reject(new Error(message.error.message)) : resolve(message.result),
    );
  });
}

async function evaluate(expression) {
  const result = await cdp("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  return result.result.value;
}

await cdp("Page.enable");
await cdp("Runtime.enable");
await cdp("Page.navigate", { url: "http://localhost:5174/" });
let bodyText = "";
for (let index = 0; index < 40; index += 1) {
  await delay(250);
  bodyText = await evaluate("document.body.innerText");
  if (bodyText.includes("Tidak bisa terhubung ke API")) break;
}
if (!bodyText.includes("Tidak bisa terhubung ke API")) {
  throw new Error(`Pesan server mati tidak muncul. Halaman: ${bodyText}`);
}

const { data } = await cdp("Page.captureScreenshot", {
  format: "png",
  captureBeyondViewport: true,
});
const imagePath = new URL("../artifacts/pengujian/08-server-mati.png", import.meta.url);
await mkdir(fileURLToPath(new URL("../artifacts/pengujian/", import.meta.url)), {
  recursive: true,
});
await writeFile(imagePath, Buffer.from(data, "base64"));
console.log("Server mati ditampilkan dengan pesan koneksi: OK");
socket.close();
