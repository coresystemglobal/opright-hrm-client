const WebSocket = require('ws');
 
const ws = new WebSocket('ws://localhost:2017/Fingerenrolment');
 
ws.on('open', () => {
  console.log('[Connected]');
 
  // Step 1: Connect
  const connectCommand = {
    SessionID: 'session-001',
    Command: 'connect'
  };
  ws.send(JSON.stringify(connectCommand));
});
 
ws.on('message', (data) => {
  const message = JSON.parse(data.toString());
  console.log('[Received]:', message);

  // Step 2: Once connected, start enrolment
  
  if (message.State === 'connected') {
    setTimeout(() => {
      const startCommand = {
        SessionID: 'session-001',
        Command: 'start',
        Configuration: {
          Version: '3.1.0',
          QualityAlgorithm: 'nfiq2',
          DuplicateCheck: true,
          SequenceCheck: false,
          UseImageService: false,
          ImageServiceUrl: '',
          Sequences: [
            {
              ImpressionType: 'LivescanPlain',
              Positions: [1] // Right Thumb
            }
          ],
          DeviceSettings: {
            Name: 'ZF1',
            UseLEDs: true,
            FakeDetection: false,
            Contamination: false
          },
          EnrolmentSettings: {
            ControlFingerThreshold: 20,
            Plain: {
              DuplicationThreshold: 30,
              ShowBoundingBox: true,
              ShowInformationinBox: true,
              MaxDuration: 10,
              MaxQualityThumb: 40,
              MinQualityThumb: 30
            }
          }
        }
      };

      ws.send(JSON.stringify(startCommand));
      console.log('[Sent]: start command');
    }, 1000);
  }


  // Optional: handle specific events like completed
  if (message.State === 'enrolment:completed') {
    console.log('[Enrolment Complete!]');

    // You could disconnect here
    const disconnectCommand = {
      SessionID: 'session-001',
      Command: 'disconnect'
    };
    ws.send(JSON.stringify(disconnectCommand));
  }
});
 
ws.on('error', (err) => {
  console.error('[WebSocket Error]:', err.message);
});
 
ws.on('close', () => {
  console.log('[WebSocket Closed]');
});
