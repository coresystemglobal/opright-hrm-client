const WebSocket = require('ws');

const zf1WsUrl = 'ws://127.0.0.1:2017';
const verificationEndpoint = 'https://example.com/verify-fingerprint';

const ws = new WebSocket(zf1WsUrl);

ws.on('open', () => {
  console.log('Connected to ZF1 WebSocket server');

  // Start capture with configuration (adapt to your needs)
  const startCaptureConfig = {
    Command: 'start',
    Configuration: {
      Version: '3.1.0',
      QualityAlgorithm: 'nfiq2',
      DuplicateCheck: true,
      // ... (other configuration settings)
    },
  };

  ws.send(JSON.stringify(startCaptureConfig));
});

ws.on('message', (data) => {
  try {
    const message = JSON.parse(data);

    if (message === 'started') {
      console.log('Scanning started');
    } else if (message.enrolment === 'start') {
      console.log(`Enrollment sequence started: ${message.EnrolmentSequenceName} (ID: ${message.SequenceId})`);
      console.log(`NIST Position Set: ${message.NistPositionSet}`);

      // Wait for fingerprint data...
    } else if (message.fingerprint) {
      console.log('Fingerprint data received!');

      // Extract and prepare fingerprint data for verification
      const fingerprintData = message.fingerprint;
      sendFingerprintDataToVerificationEndpoint(fingerprintData);
    }
  } catch (error) {
    console.error('Error parsing message:', error);
  }
});

ws.on('error', (error) => {
  console.error('WebSocket error:', error);
});

ws.on('close', () => {
  console.log('WebSocket connection closed');
});
