const WebSocket = require('ws');
const winston = require('winston');
const config = require('./config');

// Create a Winston logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.Console({
      handleExceptions: true,
    }),
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

class CaptureService {
  constructor() {
    this.config = config;
    this.wsUrl = `ws://${this.config.Servers.Server.Listener.ip}:${this.config.Servers.Server.Listener.port}`;
    this.scanQualityThreshold = this.config.Scanning.ScanQualityThreshold;
    this.fingersToScan = this.config.Scanning.FingersToScan;
    this.scanResults = {}; // Store scan results
    this.logger = logger; // Assign the logger
    this.currentFinger = 0; // Initialize current finger to 0

    this.establishWebSocketConnection();
  }

  establishWebSocketConnection() {
    this.ws = new WebSocket(this.wsUrl);
    this.ws.on('open', () => this.initiateScan());
    this.ws.on('message', (data) => this.handleMessage(data));
    this.ws.on('error', (error) => this.handleError(error));
    this.ws.on('close', () => this.handleClose());
  }

  initiateScan() {
    console.log('Initiating scan...');
    this.logger.info('Initiating scan...');
    const startScanMessage = {
      Command: 'start',
      Configuration: {
        Version: '3.1.0',
        QualityAlgorithm: this.config.Scanning.QualityAlgorithm,
        DuplicateCheck: this.config.Scanning.DuplicateCheck,
        //... (other configuration settings)
      },
    };
    console.log('Start Scan Message:', startScanMessage);
    this.ws.send(JSON.stringify(startScanMessage));
  }

  handleMessage(data) {
    console.log('Received Message:', data);
    const message = JSON.parse(data);
    if (message.scanQuality) {
      console.log(`Finger ${this.currentFinger} scan quality: ${message.scanQuality}%`);
      this.logger.info(`Finger ${this.currentFinger} scan quality: ${message.scanQuality}%`);
      if (message.scanQuality >= this.scanQualityThreshold) {
        console.log(`Pass: Finger ${this.currentFinger} scan quality meets the threshold.`);
        this.logger.info(`Pass: Finger ${this.currentFinger} scan quality meets the threshold.`);
        this.scanResults[this.currentFinger] = 'Pass';
        this.proceedToNextFinger();
      } else {
        console.log(`Fail: Finger ${this.currentFinger} scan quality does not meet the threshold.`);
        this.logger.info(`Fail: Finger ${this.currentFinger} scan quality does not meet the threshold.`);
        this.scanResults[this.currentFinger] = 'Fail';
        this.proceedToNextFinger();
      }
    } else if (message.fingerprint) {
      console.log(`Finger ${this.currentFinger} fingerprint data received.`);
      this.logger.info(`Finger ${this.currentFinger} fingerprint data received.`);
      // Process fingerprint data (if needed)
    }
  }

  handleError(error) {
    console.log('Error occurred:', error);
    this.logger.error(`Error occurred (Code: ${error.code}): ${error.message}`);
    if (error.code === 'ECONNREFUSED') {
      console.log('Server refused the connection. Check server status.');
      this.logger.error('Server refused the connection. Check server status.');
    } else if (error.code === 'ECONNRESET') {
      console.log('Server reset the connection. Try reconnecting.');
      this.logger.error('Server reset the connection. Try reconnecting.');
    }
  }

  handleClose() {
    console.log('WebSocket connection closed.');
    this.logger.info('WebSocket connection closed.');
  }

  proceedToNextFinger() {
    this.currentFinger++;
    if (this.currentFinger < this.fingersToScan.length) {
      console.log(`Proceeding to scan finger ${this.currentFinger}...`);
      this.logger.info(`Proceeding to scan finger ${this.currentFinger}...`);
      const scanNextFingerMessage = {
        Command: 'scanNextFinger',
        Finger: this.currentFinger,
      };
      console.log('Scan Next Finger Message:', scanNextFingerMessage);
      this.ws.send(JSON.stringify(scanNextFingerMessage));
    } else {
      console.log('All fingers scanned. Stopping scan...');
      this.logger.info('All fingers scanned. Stopping scan...');
      this.stopScan();
    }
  }

  stopScan() {
    console.log('Stopping scan...');
    this.logger.info('Stopping scan...');
    const stopScanMessage = {
      Command: 'stop',
    };
    console.log('Stop Scan Message:', stopScanMessage);
    this.ws.send(JSON.stringify(stopScanMessage));
    this.ws.close();
  }

  skipFinger() {
    console.log(`Skipping finger ${this.currentFinger}...`);
    this.logger.info(`Skipping finger ${this.currentFinger}...`);
    this.proceedToNextFinger();
  }
}

// Create an instance of the CaptureService class
const captureService = new CaptureService();
