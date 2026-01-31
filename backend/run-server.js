// Wrapper to keep server alive
process.env.SKIP_DATABASE = 'true';

console.log('🚀 Starting server wrapper...');

// Keep process alive with a timer
const keepAlive = setInterval(() => {
  // This keeps the event loop active
}, 60000);

// Import and start the server
require('./dist/server.js');

console.log('✅ Server module loaded');

// Prevent process exit
process.stdin.resume();

console.log('✅ Process will stay alive. Press Ctrl+C to stop.');

