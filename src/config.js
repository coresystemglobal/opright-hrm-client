module.exports = {
    Servers: {
      Server: {
        Listener: {
          ip: '127.0.0.1',
          port: 2017,
          ssl: false
        },
        Certificate: {
          file: 'Certificate/openssl.localhost.pfx',
          password: 'dermalog!' // No Change (Please ensure this is secure in a production environment)
        },
        rootPath: 'Web',
        defaultSite: 'admin.html',
        httpSessionTimeoutInMin: 30,
        cacheControl: 'no-cache',
        accessControlAllowOrigin: '', // No Change (Consider setting this for security)
        remoteStop: false,
        remoteRestart: false
      }
    },
    Scanning: {
      QualityAlgorithm: 'nfiq2', // New Addition (Default quality algorithm)
      DuplicateCheck: true, // New Addition (Enable duplicate checks by default)
      ScanQualityThreshold: 70, // New Addition (Default scan quality threshold, 70%)
      FingersToScan: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] // New Addition (Default fingers to scan)
    },
    WebSocket: {
      ConnectionTimeout: 30000, // New Addition (Default WebSocket connection timeout, 30 seconds)
      ReconnectionAttempts: 3, // New Addition (Default number of reconnection attempts)
      ReconnectionDelay: 5000 // New Addition (Default reconnection delay, 5 seconds)
    }
  };
  