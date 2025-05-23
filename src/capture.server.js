
const WebSocket = require('ws');
const axios = require('axios');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const QUALITY_THRESHOLD = 60;

// WebSocket Connection Setup
const ws = new WebSocket('ws://localhost:2017/Fingerenrolment');

ws.on('open', () => {
  console.log('[Connected to device]');

  const connectCommand = {
    SessionID: 'session-001',
    Command: 'connect'
  };
  ws.send(JSON.stringify(connectCommand));
});

ws.on('message', (data) => {
const message = JSON.parse(data.toString());
console.log('[Received]:', message.SessionID, message.ImageType)

const convertToISO = async () => {
    const base64Input =  message.Image;
    try {
      const response = await axios.post('http://localhost:8080/convert', {
        input: base64Input,
        inputType: 'PNG',
        outputType: 'ISO'
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      console.log('[✅ Enrolment Complete!]');
      console.log("ISO OUTPUT", response.data.output)
      // return response.data.output;
      
      if (!response) throw new Error('No output in API response');

    } catch (error) {
      console.error('[❌ API conversion failed]:', error.message || error);
    }
  }

  function saveBase64AsText(base64String, label = 'fingerprint') {
    const TEXT_DIR = path.join(__dirname, 'base64');
    if (!fs.existsSync(TEXT_DIR)) fs.mkdirSync(TEXT_DIR, { recursive: true });

    const filePath = path.join(TEXT_DIR, `${label}-${Date.now()}.txt`);
    try {
      fs.writeFileSync(filePath, base64String);
      console.log(`[📄 Saved base64 to]: ${filePath}`);
      return filePath;
    } catch (err) {
      console.error('[❌ Error saving base64 to txt]:', err.message);
      return null;
    }
  }

// Step 1: Start enrolment after connection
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
            MinQualityThumb: 20
          }
        }
      }
    };

    ws.send(JSON.stringify(startCommand));
    console.log('[Sent]: start command');
  }, 2000);
}

// Step 2: When enrolment is completed, convert the base64 to iso
if (message.State === 'enrolment') {
  console.log('[Enrolment in progress]');
  saveBase64AsText(message.Image, message.ImageType);
  convertToISO();
  
  console.log('[Image Type]:', message);
  if (message.EnrolmentState === 'enrolment:step:completed'){
    
    console.log("ENROLMENT COMPLETED!")
  }
  
  // // Step 3: Disconnect session
  const disconnectCommand = {
    SessionID: 'session-001',
    Command: 'disconnect'
  };

  const disconnectTimeout = setTimeout(() => {
    console.log('[❌ Disconnect timeout]');
    ws.send(JSON.stringify(disconnectCommand));
  }, 10000); // 10 seconds
  ws.send(JSON.stringify(disconnectCommand));
  }
});

ws.on('error', (err) => {
  console.error('[WebSocket Error]:', err.message);
});

ws.on('close', () => {
  console.log('[WebSocket Closed]');
});
