const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const os = require('os');
const qrcode = require('qrcode');

const app = express();
const server = http.createServer(app);
const websckt = new WebSocket.Server({ server });
const pport = 34124;

app.use(express.static('content'));

websckt.on('connection', (ws) => {
  console.log('yo a device joined the chat');

  ws.on('message', (message) => {
    websckt.clients.forEach((client) => {
      if (client !== ws && client.readyState === WebSocket.OPEN) {
        client.send(message.toString());
      }
    });
  });

  ws.on('close', () => {
    console.log('some devic left the chat');
  });
});
// func for getting the local user ip
function localupgetter() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

server.listen(pport, '0.0.0.0', async () => {
  const localIP = localupgetter();
  const ppc = `http://${localIP}:${pport}/pad.html`;
  const pc = `http://localhost:${pport}/pc.html`;

  console.log('\n======================================');
  console.log('InkBridge Server v1.0.0');
  console.log('======================================\n');
  console.log(`pc url:   ${pc}`);
  console.log(`scan the qr code below (or type ${ppc}):\n`);
  
  console.log(await qrcode.toString(ppc, { type: 'terminal', small: true }));
});
