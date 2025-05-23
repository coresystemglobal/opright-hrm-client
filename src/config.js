// module.exports = {
//     Servers: {
//       Server: {
//         Listener: {
//           ip: '127.0.0.1',
//           port: 2017,
//           ssl: false
//         },
//         Certificate: {
//           file: 'Certificate/openssl.localhost.pfx',
//           password: 'dermalog!' // No Change (Please ensure this is secure in a production environment)
//         },
//         rootPath: 'Web',
//         defaultSite: 'admin.html',
//         httpSessionTimeoutInMin: 30,
//         cacheControl: 'no-cache',
//         accessControlAllowOrigin: '', // No Change (Consider setting this for security)
//         remoteStop: false,
//         remoteRestart: false
//       }
//     },
//     Scanning: {
//       QualityAlgorithm: 'nfiq2', // New Addition (Default quality algorithm)
//       DuplicateCheck: true, // New Addition (Enable duplicate checks by default)
//       ScanQualityThreshold: 70, // New Addition (Default scan quality threshold, 70%)
//       FingersToScan: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] // New Addition (Default fingers to scan)
//     },
//     WebSocket: {
//       ConnectionTimeout: 30000, // New Addition (Default WebSocket connection timeout, 30 seconds)
//       ReconnectionAttempts: 3, // New Addition (Default number of reconnection attempts)
//       ReconnectionDelay: 5000 // New Addition (Default reconnection delay, 5 seconds)
//     }
//   };


//   const WebSocket = require('ws');
// const fs = require('fs');
// const path = require('path');
// const axios = require('axios');

// const QUALITY_THRESHOLD = 60;
// const TEMPLATES_DIR = path.join(__dirname, 'templates');
// if (!fs.existsSync(TEMPLATES_DIR)) fs.mkdirSync(TEMPLATES_DIR, { recursive: true });

// async function convertBase64ToISO(base64Input) {
//   console.log('[📤 Sending image base64 to API]');
//   try {
//     const response = await axios.post('http://localhost:8080/convert', {
//       input: base64Input,
//       inputType: 'PNG',
//       outputType: 'ISO'
//     }, {
//       headers: { 'Content-Type': 'application/json' }
//     });

//     const isoBase64 = response.data?.output;
//     if (!isoBase64) throw new Error('No output from API');

//     const isoPath = path.join(TEMPLATES_DIR, `fingerprint-${Date.now()}.iso`);
//     fs.writeFileSync(isoPath, Buffer.from(isoBase64, 'base64'));

//     console.log('[🔐 ISO Template Base64]:');
//     console.log(isoBase64);
//     console.log(`[✅ ISO file saved]: ${isoPath}`);
//   } catch (err) {
//     console.error('[❌ ISO conversion failed]:', err.message || err);
//   }
// }

// // const ws = new WebSocket('ws://localhost:2017/Fingerenrolment');

// // ws.on('open', () => {
// //   console.log('[WebSocket Connected]');
// //   ws.send(JSON.stringify({ SessionID: 'session-001', Command: 'connect' }));
// // });

// // ws.on('message', async (data) => {
// //   const message = JSON.parse(data);
// //   console.log('[Received]:', message);

// //   if (message.State === 'connected') {
// //     setTimeout(() => {
// //       ws.send(JSON.stringify({
// //         SessionID: 'session-001',
// //         Command: 'start',
// //         Configuration: {
// //           Version: '3.1.0',
// //           QualityAlgorithm: 'nfiq2',
// //           DuplicateCheck: true,
// //           SequenceCheck: false,
// //           UseImageService: false,
// //           Sequences: [{ ImpressionType: 'LivescanPlain', Positions: [1] }],
// //           DeviceSettings: {
// //             Name: 'ZF1',
// //             UseLEDs: true,
// //             FakeDetection: false,
// //             Contamination: false
// //           },
// //           EnrolmentSettings: {
// //             ControlFingerThreshold: 20,
// //             Plain: {
// //               DuplicationThreshold: 30,
// //               ShowBoundingBox: true,
// //               ShowInformationinBox: true,
// //               MaxDuration: 10,
// //               MaxQualityThumb: 40,
// //               MinQualityThumb: 30
// //             }
// //           }
// //         }
// //       }));
// //       console.log('[Sent]: start command');
// //     }, 1000);
// //   }

// //   if (message.State === 'enrolment' && message.EnrolmentState === 'enrolment:step:progress') {
// //     const quality = message.Quality?.Value ?? -1;
// //     console.log(`[📊 Quality Score]: ${quality}`);
// //     if (quality >= QUALITY_THRESHOLD) {
// //       console.log(`[🚦 Quality ${quality} ≥ ${QUALITY_THRESHOLD}, sending STOP]`);
// //       ws.send(JSON.stringify({ SessionID: 'session-001', Command: 'stop' }));
// //     }
// //   }

// //   if (message.State === 'stopped' && message.Image) {
// //     const rawBase64 = message.Image;
// //     console.log('[🖼️ Captured fingerprint image base64 length]:', rawBase64.length);
// //     await convertBase64ToISO(rawBase64);
// //     const disconnectCommand = { SessionID: 'session-001', Command: 'disconnect' };
// //     ws.send(JSON.stringify(disconnectCommand));
// //   }
// // });

// // ws.on('error', (err) => console.error('[WebSocket Error]:', err.message));
// // ws.on('close', () => console.log('[WebSocket Closed]'));

  

// const WebSocket = require('ws');
// const fs = require('fs');
// const path = require('path');
// const axios = require('axios');
// const { execSync } = require('child_process');

// // Ensure images directory exists
// // const QUALITY_THRESHOLD = 60;
// // const IMAGES_DIR = path.join(__dirname, 'images');
// // const TEMPLATES_DIR = path.join(__dirname, 'templates');
// // const isoFilePath = path.join(__dirname, 'iso')

// // 2. (Re)use your helper to save and read back the last-saved image
// // function getLatestPngImage() {
// //   const files = fs.readdirSync(IMAGES_DIR)
// //     .filter(f => f.endsWith('.png'))
// //     .map(f => ({ file: f, time: fs.statSync(path.join(IMAGES_DIR, f)).mtimeMs }))
// //     .sort((a, b) => b.time - a.time);

// //   if (!files.length) throw new Error('No PNG files found in images folder.');
// //   return path.join(IMAGES_DIR, files[0].file);
// // }

// // // Create directories if they don't exist
// // [IMAGES_DIR, TEMPLATES_DIR].forEach(dir => {
// // if (!fs.existsSync(dir)) {
// //   fs.mkdirSync(dir, { recursive: true });
// // }
// // });

// // async function convertToISO() {
// //   const imagePath = getLatestPngImage();
// //   function getBase64Image(imagePath) {
// //   const buffer = fs.readFileSync(imagePath);
// //   return buffer.toString('base64'); // do not add data:image/png;base64 prefix
// // }
// //   const base64Input =  getBase64Image(imagePath);
// //   console.log("BASE64 INPUT", base64Input)
// //   try {
// //     const response = await axios.post('http://localhost:8080/convert', {
// //       input: base64Input,
// //       inputType: 'PNG',    // or 'WSQ', if that’s what your image is
// //       outputType: 'ISO'      // or 'ANSI', depending on what you need
// //     }, {
// //       headers: {
// //         'Content-Type': 'application/json'
// //       }
// //     });

// //     const base64Output = response.data.output;
// //     if (!base64Output) throw new Error('No output in API response');

// //     const outputPath = path.join(TEMPLATES_DIR, `fingerprint-${Date.now()}.iso`);
// //     fs.writeFileSync(outputPath, Buffer.from(base64Output, 'base64'));

// //     console.log(`[✅ ISO template saved]: ${outputPath}`);
// //   } catch (error) {
// //     console.error('[❌ API conversion failed]:', error.message || error);
// //   }
// // }

// // // Run the conversion
// // // convertToISO();

// // /**
// //  * Save base64 image as PNG
// //  * @param {string} base64Str - Base64 encoded image string
// //  * @param {string} [customPath] - Optional custom path, defaults to standard path
// //  * @returns {Buffer} - Image buffer
// //  */

// // function saveBase64AsPng(base64Str, customPath = null) {
// //   // Check if base64 string is valid
// //   if (!base64Str || base64Str.length < 50) {
// //     console.error('[❌ Invalid Base64 Image]');
// //     return null;
// //   }

// //   // Remove data URL prefix if present
// //   const base64Data = base64Str.replace(/^data:image\/jpeg;base64,/i, '');
  
// //   try {
// //     // Create buffer from base64
// //     const buffer = Buffer.from(base64Data, 'base64');
    
// //     // Determine file path
// //     const filePath = customPath || path.join(__dirname, 'images', `fingerprint-${Date.now()}.png`);
    
// //     // Ensure directory exists
// //     const directory = path.dirname(filePath);
// //     if (!fs.existsSync(directory)) {
// //       fs.mkdirSync(directory, { recursive: true });
// //     }

// //     // Write buffer to file
// //     fs.writeFileSync(filePath, buffer);
// //     console.log(`[✅ Saved PNG]: ${filePath}`);
// //     // // Run the conversion
// //     // convertToISO();
// //     return buffer;
// //   } catch (error) {
// //     console.error('[❌ PNG Save Error]:', error);
// //     return null;
// //   }
// // }


// // /**
// //  * Save ISO template buffer to file
// //  * @param {Array|Buffer} templateData - Template data to save
// //  * @param {number} [position=1] - Finger position
// //  * @returns {string} - Path of saved file
// //  */
// // function saveISOBuffer(templateData, position = 1) {
// // // Ensure templateData is a buffer
// // const buffer = Buffer.isBuffer(templateData) 
// //   ? templateData 
// //   : Buffer.from(templateData);

// // // Create unique filename with timestamp and position
// // const isoFilePath = path.join(
// //   TEMPLATES_DIR, 
// //   `fingerprint-pos-${position}-${Date.now()}.iso`
// // );

// // try {
// //   // const saveISOBuffer
// //   fs.writeFileSync(isoFilePath, buffer);
// //   console.log(`[✅ Saved ISO Template]: ${isoFilePath}`);
// //   return isoFilePath;
// // } catch (error) {
// //   console.error('[❌ ISO Save Error]:', error);
// //   return null;
// // }
// // }

// // // WebSocket Connection Setup
// // const ws = new WebSocket('ws://localhost:2017/Fingerenrolment');

// // ws.on('open', () => {
// // console.log('[Connected to device]');

// // const connectCommand = {
// //   SessionID: 'session-001',
// //   Command: 'connect'
// // };
// // ws.send(JSON.stringify(connectCommand));
// // });

// // ws.on('message', (data) => {
// // const message = JSON.parse(data.toString());
// // console.log('[Received]:', message);

// // // Step 1: Start enrolment after connection
// // if (message.State === 'connected') {

// //   setTimeout(() => {
// //     const startCommand = {
// //       SessionID: 'session-001',
// //       Command: 'start',
// //       Configuration: {
// //         Version: '3.1.0',
// //         QualityAlgorithm: 'nfiq2',
// //         DuplicateCheck: true,
// //         SequenceCheck: false,
// //         UseImageService: false,
// //         ImageServiceUrl: '',
// //         Sequences: [
// //           {
// //             ImpressionType: 'LivescanPlain',
// //             Positions: [1] // Right Thumb
// //           }
// //         ],
// //         DeviceSettings: {
// //           Name: 'ZF1',
// //           UseLEDs: true,
// //           FakeDetection: false,
// //           Contamination: false
// //         },
// //         EnrolmentSettings: {
// //           ControlFingerThreshold: 20,
// //           Plain: {
// //             DuplicationThreshold: 30,
// //             ShowBoundingBox: true,
// //             ShowInformationinBox: true,
// //             MaxDuration: 10,
// //             MaxQualityThumb: 40,
// //             MinQualityThumb: 20
// //           }
// //         }
// //       }
// //     };

// //     ws.send(JSON.stringify(startCommand));
// //     console.log('[Sent]: start command');
// //   }, 2000);
// // }

// // // Step 2: When enrolment is completed
// // if (message.State === 'enrolment') {
// //   console.log('[✅ Enrolment Complete!]');

// //   // Save fingerprint image (base64 JPEG → PNG)
// //   if (message.Image) {
// //     const imageType = message.ImageType || 'data:image/jpeg;base64';
// //     const fullBase64Image = `${imageType},${message.Image}`;
    
// //     const binaryData = saveBase64AsPng(fullBase64Image);
// //     console.log('[ℹ️  Binary PNG size]:', binaryData?.length || 'N/A');

// //     // Step 3: Disconnect session
// //     const disconnectCommand = {
// //       SessionID: 'session-001',
// //       Command: 'disconnect'
// //     };
// //     ws.send(JSON.stringify(disconnectCommand));
// //   } else {
// //     console.warn('[⚠️ No fingerprint image found in message]');
// //   }

// //   if (message.EnrolmentState == 'enrolment:step:completed'){
// //     console.log("ENROLMENT COMPLETED!")
// //   }

// //   // Save ISO template (FingerprintTemplates array)
// //   console.log("FInding ISO template in the folder")
// //   function getLatestImagePath() {
// //     const pngFiles = fs.readdirSync(IMAGES_DIR)
// //       .filter(f => f.endsWith('.png')) // only PNG files
// //       .map(f => ({
// //         name: f,
// //         time: fs.statSync(path.join(IMAGES_DIR, f)).mtimeMs
// //       }))
// //       .sort((a, b) => b.time - a.time); // newest first

// //     if (!pngFiles.length) {
// //       throw new Error('No fingerprint images found in images/');
// //     }
// //     console.log("Latest image path:", pngFiles[1]);
// //     return path.join(IMAGES_DIR, pngFiles[0].name);
    
// //   }
// //   const tempInputPath = getLatestImagePath();
// //   const isoOutputPath = path.join(TEMPLATES_DIR, `fingerprint-${Date.now()}.iso`);

// //   // Run the conversion
// //     // convertToISO();
// // const imagePath = getLatestImagePath();
// // console.log('[🖼️] Using latest fingerprint image:', imagePath);

// //   if (Array.isArray(message.Fingerprints)) {
// //     message.Fingerprints.forEach(fingerprint => {
// //       const templates = fingerprint.FingerprintTemplates || [];
// //       const isoTemplate = templates.find(t => t.TemplateType === 1); // 1 = ISO

// //       if (isoTemplate?.TemplateData?.data) {
// //         saveISOBuffer(isoTemplate.TemplateData.data, fingerprint.Position);
// //       } else {
// //         console.warn(`[⚠️ No ISO template found for position ${fingerprint.Position}]`);
// //       }
// //     });
// //   } else {
// //     console.warn('[⚠️ Fingerprints data missing in response]');
// //   }

  
// //   // // Step 3: Disconnect session
// //   const disconnectCommand = {
// //     SessionID: 'session-001',
// //     Command: 'disconnect'
// //   };

// //   // const disconnectTimeout = setTimeout(() => {
// //   //   console.log('[❌ Disconnect timeout]');
// //   //   ws.send(JSON.stringify(disconnectCommand));
// //   // }, 10000); // 10 seconds
// //   // ws.send(JSON.stringify(disconnectCommand));
// // }
// // });

// // ws.on('error', (err) => {
// // console.error('[WebSocket Error]:', err.message);
// // });

// // ws.on('close', () => {
// // console.log('[WebSocket Closed]');
// // });