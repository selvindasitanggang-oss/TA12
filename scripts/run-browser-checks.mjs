import { mkdir, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const appUrl = "http://localhost:5174";
const apiUrl = "http://127.0.0.1:8001/api";
const outputDir = new URL("../artifacts/pengujian/", import.meta.url);
const fixtureDir = new URL("../artifacts/pengujian/fixtures/", import.meta.url);
const validImage = new URL("../src/assets/hero.png", import.meta.url);
const stamp = Date.now();
const accountA = {
  name: "Penguji SiPustaka A",
  email: `codex-qa-a-${stamp}@example.test`,
  password: "UjiSiPustaka-2026",
};
const accountB = {
  name: "Penguji SiPustaka B",
  email: `codex-qa-b-${stamp}@example.test`,
  password: "UjiSiPustaka-2026",
};
const bookTitle = `Buku Uji ${stamp}`;
const screenshots = [];
const report = [];

await mkdir(fixtureDir, { recursive: true });
await writeFile(new URL("bukan-gambar.txt", fixtureDir), "ini bukan gambar");
await writeFile(new URL("gambar-terlalu-besar.png", fixtureDir), Buffer.alloc(2_100_000, 7));

const target = await (
  await fetch("http://127.0.0.1:9333/json/new?about:blank", { method: "PUT" })
).json();
if (!target) throw new Error("Tab Chrome tidak ditemukan.");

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
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.text);
  }
  return result.result.value;
}

async function navigate(path) {
  await cdp("Page.navigate", { url: `${appUrl}${path}` });
  await delay(700);
  await evaluate("window.alert = () => {}; window.confirm = () => true;");
}

async function fill(selector, value) {
  const expression = `(() => {
    const element = document.querySelector(${JSON.stringify(selector)});
    if (!element) return false;
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value')?.set;
    setter ? setter.call(element, ${JSON.stringify(value)}) : element.value = ${JSON.stringify(value)};
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`;
  if (!(await evaluate(expression))) throw new Error(`Input tidak ditemukan: ${selector}`);
}

async function setFile(file) {
  const { root } = await cdp("DOM.getDocument");
  const { nodeId } = await cdp("DOM.querySelector", {
    nodeId: root.nodeId,
    selector: 'input[type="file"]',
  });
  if (!nodeId) throw new Error("Input sampul tidak ditemukan.");
  await cdp("DOM.setFileInputFiles", { nodeId, files: [file] });
}

async function click(selector) {
  if (!(await evaluate(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return false; e.click(); return true; })()`))) {
    throw new Error(`Elemen tidak ditemukan: ${selector}`);
  }
  await delay(800);
}

async function waitForText(text, timeout = 12_000) {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    if ((await evaluate("document.body.innerText")).includes(text)) return;
    await delay(250);
  }
  throw new Error(`Teks hasil tidak muncul: ${text}`);
}

async function waitForCoverError(timeout = 12_000) {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    const message = await evaluate(
      "document.querySelector('p.text-red-600')?.innerText ?? ''",
    );
    if (message) return message;
    await delay(250);
  }
  throw new Error("Pesan penolakan sampul tidak muncul.");
}

async function screenshot(name, status) {
  const { data } = await cdp("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: true,
  });
  const filename = `${name}.png`;
  await writeFile(new URL(filename, outputDir), Buffer.from(data, "base64"));
  screenshots.push(filename);
  report.push(`| ${name} | ${status} | [${filename}](./${filename}) |`);
}

async function setAlertNoop() {
  await evaluate("window.alert = () => {}; window.confirm = () => true;");
}

async function fillBookFields() {
  await fill('input[name="judul"]', bookTitle);
  await fill('input[name="penulis"]', "Penguji Praktikum");
  await fill('input[name="penerbit"]', "Penerbit Uji");
  await fill('input[name="tahun_terbit"]', "2024");
  await fill('input[name="stok"]', "5");
}

async function register(account, password = account.password) {
  await navigate("/register");
  await fill('input[placeholder="Nama"]', account.name);
  await fill('input[placeholder="Email"]', account.email);
  await fill('input[placeholder="Password"]', password);
  await fill('input[placeholder="Konfirmasi password"]', password);
  await click("form button");
}

async function login(account) {
  await navigate("/login");
  await fill('input[placeholder="Email"]', account.email);
  await fill('input[placeholder="Password"]', account.password);
  await click("form button");
}

await mkdir(outputDir, { recursive: true });
await cdp("Page.enable");
await cdp("Runtime.enable");
await cdp("DOM.enable");
await navigate("/login");
await setAlertNoop();

try {
  await fill('input[placeholder="Email"]', "tidak-terdaftar@example.test");
  await fill('input[placeholder="Password"]', "Password-Salah");
  await click("form button");
  await waitForText("Email atau password salah");
  await screenshot("01-login-gagal", "Login salah menampilkan pesan gagal");

  await register(accountA, "1234");
  await waitForText("password");
  await screenshot("02-validasi-422", "Password pendek ditolak oleh validasi HTTP 422");

  await register(accountA);
  await waitForText("Login SiPustaka");
  await login(accountA);
  await waitForText(accountA.name);

  await navigate("/books/create");
  await fillBookFields();
  await setFile(fileURLToPath(validImage));
  await click('button[type="submit"]');
  await waitForText(bookTitle);
  await screenshot("03-upload-sampul-berhasil", "Buku dan sampul PNG berhasil disimpan");

  await navigate("/books/create");
  await fillBookFields();
  await setFile(fileURLToPath(new URL("gambar-terlalu-besar.png", fixtureDir)));
  await click('button[type="submit"]');
  const largeImageError = await waitForCoverError();
  await screenshot("04-upload-terlalu-besar", `Sampul lebih dari 2 MB ditolak: ${largeImageError}`);

  await navigate("/books/create");
  await fillBookFields();
  await setFile(fileURLToPath(new URL("bukan-gambar.txt", fixtureDir)));
  await click('button[type="submit"]');
  const invalidImageError = await waitForCoverError();
  await screenshot("05-upload-format-salah", `Format sampul ditolak: ${invalidImageError}`);

  await navigate("/");
  await evaluate(`(() => { const card = [...document.querySelectorAll('div')].find(e => e.innerText.includes(${JSON.stringify(bookTitle)}) && [...e.querySelectorAll('button')].some(b => b.innerText.includes('Pinjam'))); card?.querySelector('button.bg-green-700')?.click(); return true; })()`);
  await delay(800);
  const loans = await evaluate(`fetch(${JSON.stringify(`${apiUrl}/loans`)}, { headers: { Authorization: 'Bearer ' + localStorage.getItem('token'), Accept: 'application/json' } }).then(r => r.json())`);
  const loan = loans.find((item) => item.book?.judul === bookTitle);
  if (!loan) throw new Error("Pinjaman uji tidak ditemukan di API.");

  await evaluate("document.querySelector('nav button')?.click()");
  await waitForText("Login SiPustaka");
  await register(accountB);
  await waitForText("Login SiPustaka");
  await login(accountB);
  await waitForText(accountB.name);
  const forbidden = await evaluate(`fetch(${JSON.stringify(`${apiUrl}/loans/${loan.id}`)}, { method: 'PATCH', headers: { Authorization: 'Bearer ' + localStorage.getItem('token'), Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'Dikembalikan' }) }).then(async r => ({ status: r.status, body: await r.json() }))`);
  if (forbidden.status !== 403) throw new Error(`Hak akses pinjaman memberi HTTP ${forbidden.status}, diharapkan 403.`);
  await evaluate(`(() => { const result = document.createElement('div'); result.style = 'position:fixed;inset:0 0 auto;background:#7f1d1d;color:white;padding:24px;font:20px sans-serif;z-index:99999'; result.textContent = 'Pengujian hak akses peminjaman: HTTP ${forbidden.status} — akses ditolak untuk pemilik akun lain.'; document.body.prepend(result); })()`);
  await screenshot("06-hak-akses-403", "Akun kedua ditolak saat mengubah pinjaman akun pertama (HTTP 403)");

  await evaluate("document.querySelector('nav button')?.click()");
  await waitForText("Login SiPustaka");
  await screenshot("07-logout", "Logout menghapus sesi dan kembali ke halaman login");

  await login(accountA);
  await waitForText(accountA.name);
  const cleanup = await evaluate(`(async () => {
    const headers = { Authorization: 'Bearer ' + localStorage.getItem('token'), Accept: 'application/json' };
    const loanResult = await fetch(${JSON.stringify(`${apiUrl}/loans/${loan.id}`)}, { method: 'DELETE', headers });
    const books = await fetch(${JSON.stringify(`${apiUrl}/books`)}, { headers }).then(r => r.json());
    const testBook = books.find(book => book.judul === ${JSON.stringify(bookTitle)});
    const bookResult = testBook ? await fetch(${JSON.stringify(apiUrl)} + '/books/' + testBook.id, { method: 'DELETE', headers }) : null;
    return { loanStatus: loanResult.status, bookStatus: bookResult?.status };
  })()`);
  if (cleanup.loanStatus !== 200 || cleanup.bookStatus !== 200) {
    throw new Error(`Pembersihan data uji gagal: ${JSON.stringify(cleanup)}`);
  }
  await evaluate("document.querySelector('nav button')?.click()");

  console.log(JSON.stringify({
    accounts: [accountA.email, accountB.email],
    loanId: loan.id,
    screenshots,
    report,
    cleanup,
  }, null, 2));
} finally {
  socket.close();
}
