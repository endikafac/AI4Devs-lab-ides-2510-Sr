const net = require('net');
const [,, host, port] = process.argv;
const timeout = 1000; // ms

if (!host || !port) {
  console.error('Usage: node wait-for-db.js <host> <port>');
  process.exit(2);
}

function check() {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let called = false;
    socket.setTimeout(timeout);
    socket.on('connect', () => {
      called = true;
      socket.destroy();
      resolve(true);
    });
    socket.on('timeout', () => {
      if (!called) { called = true; socket.destroy(); resolve(false); }
    });
    socket.on('error', () => { if (!called) { called = true; resolve(false); } });
    socket.connect(port, host);
  });
}

(async function waitLoop(){
  const maxAttempts = 60; // ~60 seconds
  for (let i = 0; i < maxAttempts; i++) {
    const ok = await check();
    if (ok) {
      console.log(`DB ${host}:${port} is reachable`);
      process.exit(0);
    }
    process.stdout.write('.');
    await new Promise(r => setTimeout(r, 1000));
  }
  console.error(`\nTimed out waiting for ${host}:${port}`);
  process.exit(1);
})();
