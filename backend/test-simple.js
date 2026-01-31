const express = require('express');
const app = express();

app.get('/test', (req, res) => {
  res.json({ message: 'Hello!' });
});

const server = app.listen(5001, () => {
  console.log('Simple test server running on port 5001');
  console.log('Server listening:', server.listening);
  const addr = server.address();
  console.log('Server address:', addr);
});

server.on('listening', () => {
  console.log('Listening event fired!');
});

console.log('Script finished executing');
