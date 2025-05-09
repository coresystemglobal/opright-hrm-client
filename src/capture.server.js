const WebSocket = require('ws');
const winston = require('winston');
const config = require('./config'); // Assuming your config file is in the same directory

// Create a Winston logger (optional, for server-side logging)
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.Console({
      handleExceptions: true,
    }),
    new winston.transports.File({ filename: 'server-error.log', level: 'error' }),
    new winston.transports.File({ filename: 'server-combined.log' }),
  ],
});

// WebSocket Server Setup
const wss = new WebSocket.Server({
  port: config.Servers.Server.Listener.port,
  host: config.Servers.Server.Listener.ip,
});

// Handle WebSocket Connections
wss.on('connection', (ws) => {
  console.log('Client connected');
  logger.info('Client connected');

  // Handle incoming messages from clients
  ws.on('message', (message) => {
    console.log(`Received message => ${message}`);
    logger.info(`Received message => ${message}`);

    try {
      const jsonData = JSON.parse(message);
      switch (jsonData.Command) {
        case 'start':
          handleStartCommand(jsonData);
          break;
        case 'scanNextFinger':
          handleScanNextFingerCommand(jsonData);
          break;
        case 'stop':
          handleStopCommand();
          break;
        default:
          console.log('Unknown command received');
          logger.info('Unknown command received');
      }
    } catch (error) {
      console.error('Error parsing JSON:', error);
      logger.error(`Error parsing JSON: ${error.message}`);
    }
  });

  // Handle errors
  ws.on('error', (error) => {
    console.error('Error occurred:', error);
    logger.error(`Error occurred (Code: ${error.code}): ${error.message}`);
  });

  // Handle connection close
  ws.on('close', () => {
    console.log('Client disconnected');
    logger.info('Client disconnected');
  });
});

// Command Handlers
function handleStartCommand(data) {
  console.log('Start command received with configuration:', data.Configuration);
  logger.info('Start command received with configuration:', data.Configuration);
  // Implement your start command logic here
  // For demonstration, send a mock response back to the client
  const response = {
    scanQuality: 90, // Mock scan quality
  };
  ws.send(JSON.stringify(response));
}

function handleScanNextFingerCommand(data) {
  console.log('Scan next finger command received for finger:', data.Finger);
  logger.info('Scan next finger command received for finger:', data.Finger);
  // Implement your scan next finger command logic here
  // For demonstration, send a mock response back to the client
  const response = {
    fingerprint: 'Mock Fingerprint Data', // Mock fingerprint data
  };
  ws.send(JSON.stringify(response));
}

function handleStopCommand() {
  console.log('Stop command received');
  logger.info('Stop command received');
  // Implement your stop command logic here
}
