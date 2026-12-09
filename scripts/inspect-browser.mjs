const targets = await (await fetch("http://127.0.0.1:9333/json/list")).json();
const target = targets.find((item) => item.type === "page");
const socket = new WebSocket(target.webSocketDebuggerUrl);
socket.addEventListener("open", () => {
  socket.send(JSON.stringify({
    id: 1,
    method: "Runtime.evaluate",
    params: {
      expression: "JSON.stringify({ url: location.href, text: document.body.innerText })",
      returnByValue: true,
    },
  }));
});
socket.addEventListener("message", (event) => {
  console.log(event.data);
  socket.close();
});
