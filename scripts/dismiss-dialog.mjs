const targets = await (await fetch("http://127.0.0.1:9333/json/list")).json();
const target = targets.find((item) => item.type === "page");
const socket = new WebSocket(target.webSocketDebuggerUrl);
socket.addEventListener("open", () => {
  socket.send(JSON.stringify({
    id: 1,
    method: "Page.handleJavaScriptDialog",
    params: { accept: true },
  }));
});
socket.addEventListener("message", (event) => {
  console.log(event.data);
  socket.close();
});
setTimeout(() => socket.close(), 3000);
