const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');
const axios = require('axios');



// Convert image to base64 strin
// Call the API to convert PNG → ISO




ws.on('open', () => {
  console.log('[WebSocket Connected]');
  ws.send(JSON.stringify({ SessionID: 'session-001', Command: 'connect' }));
});

ws.on('message', async (data) => {
  const message = JSON.parse(data.toString());
  console.log('[Received]:', message);

  // Start enrolment after connecting
  if (message.State === 'connected') {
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
          { ImpressionType: 'LivescanPlain', Positions: [1] }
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

    setTimeout(() => {
      ws.send(JSON.stringify(startCommand));
      console.log('[Sent]: start command');
    }, 1000);
  }

  // Monitor image quality
  if (message.State === 'enrolment' && message.EnrolmentState === 'enrolment:step:progress') {
    const quality = message.Quality?.Value ?? -1;
    console.log(`[📊 Quality Score]: ${quality}`);
    if (quality >= QUALITY_THRESHOLD) {
      console.log(`[🚦 Quality met threshold (${quality}), stopping scan]`);
      ws.send(JSON.stringify({ SessionID: message.SessionID, Command: 'stop' }));
    }
  }

  // When stopped, extract image and convert to ISO
  if (message.State === 'stopped') {
    console.log('[✅ Scan stopped, processing image]');
    if (message.Image) {
      const fullBase64 = `${message.ImageType || 'data:image/jpeg;base64'},${message.Image}`;
      const savedImagePath = saveBase64AsPng(fullBase64);
      await convertToISOFromImage(savedImagePath);
    } else {
      console.warn('[⚠️ No fingerprint image found in stopped response]');
    }

    // Disconnect
    ws.send(JSON.stringify({ SessionID: message.SessionID, Command: 'disconnect' }));
  }
});

ws.on('error', (err) => console.error('[WebSocket Error]:', err.message));
ws.on('close', () => console.log('[WebSocket Closed]'));

const { execSync } = require('child_process');

// Ensure images directory exists
const QUALITY_THRESHOLD = 60;
const IMAGES_DIR = path.join(__dirname, 'images');
const TEMPLATES_DIR = path.join(__dirname, 'templates');
const isoFilePath = path.join(__dirname, 'iso')



// Run the conversion
// convertToISO();

/**
 * Save base64 image as PNG
 * @param {string} base64Str - Base64 encoded image string
 * @param {string} [customPath] - Optional custom path, defaults to standard path
 * @returns {Buffer} - Image buffer
 */

function saveBase64AsPng(base64Str, customPath = null) {
//   // Check if base64 string is valid
//   if (!base64Str || base64Str.length < 50) {
//     console.error('[❌ Invalid Base64 Image]');
//     return null;
//   }

  const base64Data = base64Str.replace(/^data:image\/jpeg;base64,/i, '');
  
  try {
    const buffer = Buffer.from(base64Data, 'base64');
    const filePath = customPath || path.join(__dirname, 'images', `fingerprint-${Date.now()}.png`);
    
    // Ensure directory exists
    const directory = path.dirname(filePath);
    if (!fs.existsSync(directory)) {
      fs.mkdirSync(directory, { recursive: true });
    }

    // Write buffer to file
    fs.writeFileSync(filePath, buffer);
    console.log(`[ Saved PNG]: ${filePath}`);
    // // Run the conversion
    // convertToISO();
    return buffer;
  } catch (error) {
    console.error('[❌ PNG Save Error]:', error);
    return null;
  }
}


/**
 * Save ISO template buffer to file
 * @param {Array|Buffer} templateData - Template data to save
 * @param {number} [position=1] - Finger position
 * @returns {string} - Path of saved file
 */
function saveISOBuffer(templateData, position = 1) {
// Ensure templateData is a buffer
  const buffer = Buffer.isBuffer(templateData) 
    ? templateData 
    : Buffer.from(templateData);

  // Create unique filename with timestamp and position
  const isoFilePath = path.join(
    TEMPLATES_DIR, 
    `fingerprint-pos-${position}-${Date.now()}.iso`
  );

  try {
    // const saveISOBuffer
    fs.writeFileSync(isoFilePath, buffer);
    console.log(`[✅ Saved ISO Template]: ${isoFilePath}`);
    return isoFilePath;
  } catch (error) {
    console.error('[❌ ISO Save Error]:', error);
    return null;
  }
}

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

// Step 2: When enrolment is completed
if (message.State === 'enrolment') {
  const convertToISO = async () => {
    const base64Input =  message.Image;
    // console.log("BASE64 INPUT", base64Input)
    try {
      const response = await axios.post('http://localhost:8080/convert', {
        input: base64Input,
        inputType: 'PNG',    // or 'WSQ', if that’s what your image is
        outputType: 'ISO'      // or 'ANSI', depending on what you need
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      convertToISO();
      console.log('[✅ Enrolment Complete!]');
      // console.log("BASE64 OUTPUT", response)
      // return response.data.output;
      
      if (!response) throw new Error('No output in API response');

      // const outputPath = path.join(TEMPLATES_DIR, fingerprint-${Date.now()}.iso);
      // fs.writeFileSync(outputPath, Buffer.from(base64Output, 'base64'));

    } catch (error) {
      console.error('[❌ API conversion failed]:', error.message || error);
    }
  }
  

  if (message.EnrolmentState == 'enrolment:step:completed'){
    console.log("ENROLMENT COMPLETED!")
  }

  // Save ISO template (FingerprintTemplates array)

  // function getLatestImagePath() {
  //   const pngFiles = fs.readdirSync(IMAGES_DIR)
  //     .filter(f => f.endsWith('.png')) // only PNG files
  //     .map(f => ({
  //       name: f,
  //       time: fs.statSync(path.join(IMAGES_DIR, f)).mtimeMs
  //     }))
  //     .sort((a, b) => b.time - a.time); // newest first

  //   if (!pngFiles.length) {
  //     throw new Error('No fingerprint images found in images/');
  //   }
  //   console.log("Latest image path:", pngFiles[1]);
  //   return path.join(IMAGES_DIR, pngFiles[0].name);
    
  // }
  // const tempInputPath = getLatestImagePath();
  // const isoOutputPath = path.join(TEMPLATES_DIR, fingerprint-${Date.now()}.iso);

  
  // // Step 3: Disconnect session
  const disconnectCommand = {
    SessionID: 'session-001',
    Command: 'disconnect'
  };

  // const disconnectTimeout = setTimeout(() => {
  //   console.log('[❌ Disconnect timeout]');
  //   ws.send(JSON.stringify(disconnectCommand));
  // }, 10000); // 10 seconds
  // ws.send(JSON.stringify(disconnectCommand));
  }
});

ws.on('error', (err) => {
console.error('[WebSocket Error]:', err.message);
});

ws.on('close', () => {
console.log('[WebSocket Closed]');
});