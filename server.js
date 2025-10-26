const { SerialPort } = require("serialport");
const { ReadlineParser } = require("@serialport/parser-readline");
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { PassThrough } = require('stream');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const USE_MOCK = process.env.USE_MOCK === '1';
let parser;
if (USE_MOCK) {
  const mockStream = new PassThrough();
  parser = mockStream.pipe(new ReadlineParser({ delimiter: "\n" }));

  setInterval(() => {
    const msg = JSON.stringify({
      sensor: ["left-tw-rot","right-tw-rot","back-tw-rot","rotation","heading"][Math.floor(Math.random()*5)],
      value: Number((Math.random()*100).toFixed(2))
    }) + "\n";
    mockStream.write(msg);
  }, 1000);
} else {
  //const port = new SerialPort()

//const parser = port.pipe(new ReadlineParser({ delimiter: "\n" }));
}

// Serve the 'public' folder as the frontend
app.use(express.static('public'));

parser.on("data", data => {
  const raw = data.toString().trim()
  if (!raw) {
    return
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    console.warn("Unrecognized non-JSON line:", raw)
    return;
  }

  let msg = null;
  if (parsed && typeof parsed === "object" && parsed.sensor && "value" in parsed) {
    msg = parsed;
  }
  
  if (!msg) {
    console.warn("Unsupported JSON shape:", parsed);
    return;
  }
  console.log(msg);
  io.emit("sensorUpdate", msg);
  io.emit("stdoutUpdate", msg);
});

parser.on("error", error => {
  console.error("Serial parser error:", error)
});

server.listen(3000, "0.0.0.0", () => {
  console.log('✅ Server running at http://138.47.134.84:3000');
});