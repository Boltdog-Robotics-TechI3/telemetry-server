const log = document.getElementById("serial-log");
const content = document.getElementById("serial-log-content");

function appendLine(line) {
    const atBottom = log.scrollTop + log.clientHeight >= log.scrollHeight - 4;
    content.textContent += (content.textContent ? "\n" : "") + line;
    if (atBottom) {
        log.scrollTop = log.scrollHeight;
    }
}

const socket = io();
socket.on("stdoutUpdate", (msg) => {
    appendLine(msg.sensor + " " + msg.value);
});