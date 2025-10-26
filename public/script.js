const socket = io();

socket.on('sensorUpdate', (data) => {
  document.getElementById('temp').textContent = `${data.value} °C`;
  document.getElementById('hum').textContent = `${data.humidity} %`;
});