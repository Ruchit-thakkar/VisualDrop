import { create } from 'zustand';

export const useStore = create((set, get) => ({
  // --- Sender State ---
  sessionId: '',
  currentFrame: 0, // 0-indexed index in qrFrames
  totalFrames: 0,
  fileInfo: null, // { name, size, type, isCompressed, isEncrypted }
  qrFrames: [], // array of JSON strings
  playState: 'idle', // 'idle' | 'playing' | 'paused'
  frameSpeed: 300, // ms
  qrSize: 400, // px (default updated to 400px)
  chunkSize: 'adaptive', // 'adaptive' | 'small' | 'medium' | 'large' (default updated to adaptive)
  compression: true,
  encryption: false,
  encryptionPassword: '',
  repeatCount: 2, // Default 2 repetitions
  repeatTick: 0, // Tick counter for frame repetitions
  statusMessage: '', // Status message for progress info

  // --- Receiver State ---
  receiveSessionId: '',
  receiveFileInfo: null, // { fileName, fileSize, fileType, totalFrames, isCompressed, isEncrypted }
  receivedChunks: {}, // frameNumber (1-indexed) -> base64 string
  receivedChecksums: {}, // frameNumber -> checksum string
  receivedFrames: new Set(), // Set of received frameNumbers
  progress: 0,
  isReconstructing: false,
  isComplete: false,
  reconstructedFileUrl: '',
  reconstructedFileInfo: null,
  error: null,
  scanSpeed: 0, // frames per second
  estimatedTimeRemaining: null,
  lastScannedTime: null,
  transferStartTime: null,

  // --- Actions ---

  // Settings setters
  setFrameSpeed: (speed) => set({ frameSpeed: speed }),
  setQrSize: (size) => set({ qrSize: size }),
  setChunkSize: (size) => set({ chunkSize: size }),
  setCompression: (comp) => set({ compression: comp }),
  setEncryption: (enc) => set({ encryption: enc }),
  setEncryptionPassword: (pass) => set({ encryptionPassword: pass }),
  setRepeatCount: (count) => set({ repeatCount: count }),
  setStatusMessage: (msg) => set({ statusMessage: msg }),

  // Playback controls
  startPlaying: () => set({ playState: 'playing' }),
  pausePlaying: () => set({ playState: 'paused' }),
  resumePlaying: () => set({ playState: 'playing' }),
  restartPlaying: () => set({ currentFrame: 0, repeatTick: 0, playState: 'playing' }),
  setFrame: (index) => set({ currentFrame: index, repeatTick: 0 }),
  nextFrame: () => set((state) => {
    if (state.qrFrames.length === 0) return {};
    
    const nextTick = state.repeatTick + 1;
    if (nextTick < state.repeatCount) {
      // Repeat the current frame
      return { repeatTick: nextTick };
    } else {
      // Move to the next frame in the loop
      return { 
        repeatTick: 0, 
        currentFrame: (state.currentFrame + 1) % state.qrFrames.length 
      };
    }
  }),

  // Reset sender
  resetSender: () => set({
    sessionId: '',
    currentFrame: 0,
    totalFrames: 0,
    fileInfo: null,
    qrFrames: [],
    playState: 'idle',
    encryptionPassword: '',
    repeatTick: 0,
    statusMessage: ''
  }),

  // Prepare QR Sequence (Sender Pipeline using Worker)
  prepareTransfer: async (fileOrText) => {
    set({ 
      playState: 'idle', 
      currentFrame: 0, 
      qrFrames: [], 
      totalFrames: 0,
      statusMessage: 'Preparing transfer...',
      error: null 
    });

    let binaryData;
    let fileName = '';
    let fileType = '';
    let fileSize = 0;

    // Check if input is a File
    const isFile = fileOrText && typeof fileOrText === 'object' && typeof fileOrText.arrayBuffer === 'function';

    if (isFile) {
      fileName = fileOrText.name;
      fileType = fileOrText.type || 'application/octet-stream';
      fileSize = fileOrText.size;
      const buffer = await fileOrText.arrayBuffer();
      binaryData = new Uint8Array(buffer);
    } else {
      // It's text
      fileName = 'shared-text.txt';
      fileType = 'text/plain';
      const encoder = new TextEncoder();
      binaryData = encoder.encode(fileOrText || '');
      fileSize = binaryData.length;
    }

    const { compression, encryption, encryptionPassword, chunkSize } = get();

    // Determine numerical chunk size
    let chunkBytes = 400; // Medium (default)
    if (chunkSize === 'small') {
      chunkBytes = 150;
    } else if (chunkSize === 'large') {
      chunkBytes = 800;
    } else if (chunkSize === 'adaptive') {
      // Adaptive chunk size based on input size
      if (binaryData.length < 10000) {
        chunkBytes = 150; // Small (<10KB)
      } else if (binaryData.length < 100000) {
        chunkBytes = 400; // Medium (10KB - 100KB)
      } else {
        chunkBytes = 800; // Large (>=100KB)
      }
    }

    const sessionId = Math.random().toString(36).substring(2, 11);

    // Run in Web Worker to prevent UI blocking
    return new Promise((resolve, reject) => {
      const worker = new Worker('/transferWorker.js');

      worker.postMessage({
        type: 'GENERATE_FRAMES',
        payload: {
          binaryData,
          fileName,
          fileType,
          fileSize,
          chunkSize: chunkBytes,
          sessionId,
          compression,
          encryption,
          encryptionPassword
        }
      });

      worker.onmessage = (event) => {
        const { type, payload } = event.data;
        if (type === 'STATUS') {
          set({ statusMessage: payload });
        } else if (type === 'GENERATE_FRAMES_SUCCESS') {
          set({
            sessionId,
            fileInfo: payload.fileInfo,
            qrFrames: payload.frames,
            totalFrames: payload.totalFrames,
            currentFrame: 0,
            statusMessage: 'Ready'
          });
          worker.terminate();
          resolve();
        } else if (type === 'ERROR') {
          set({ statusMessage: '', error: payload });
          worker.terminate();
          reject(new Error(payload));
        }
      };

      worker.onerror = (err) => {
        set({ statusMessage: '', error: 'Worker thread error' });
        worker.terminate();
        reject(err);
      };
    });
  },

  // Reset receiver
  resetReceiver: () => set({
    receiveSessionId: '',
    receiveFileInfo: null,
    receivedChunks: {},
    receivedChecksums: {},
    receivedFrames: new Set(),
    progress: 0,
    isReconstructing: false,
    isComplete: false,
    reconstructedFileUrl: '',
    reconstructedFileInfo: null,
    error: null,
    scanSpeed: 0,
    estimatedTimeRemaining: null,
    lastScannedTime: null,
    transferStartTime: null,
    statusMessage: ''
  }),

  // Add scanned frame in Receiver
  addScannedFrame: async (frameString, passwordInput = '') => {
    let frameObj;
    try {
      frameObj = JSON.parse(frameString);
    } catch (e) {
      // Ignore corrupted frames
      return;
    }

    const { receiveSessionId, receiveFileInfo, receivedChunks, receivedFrames, receivedChecksums, transferStartTime } = get();

    // Check if metadata frame
    if (frameObj.fileName && frameObj.totalFrames !== undefined) {
      const frameSessionId = frameObj.sessionId || 'default-session';

      if (!receiveSessionId || receiveSessionId !== frameSessionId) {
        set({
          receiveSessionId: frameSessionId,
          receiveFileInfo: {
            fileName: frameObj.fileName,
            fileSize: frameObj.fileSize,
            fileType: frameObj.fileType,
            totalFrames: frameObj.totalFrames,
            isCompressed: !!frameObj.isCompressed,
            isEncrypted: !!frameObj.isEncrypted
          },
          receivedChunks: receiveSessionId === frameSessionId ? receivedChunks : {},
          receivedFrames: receiveSessionId === frameSessionId ? receivedFrames : new Set(),
          receivedChecksums: receiveSessionId === frameSessionId ? receivedChecksums : {},
          transferStartTime: Date.now(),
          error: null,
          statusMessage: 'Scanning frames...'
        });

        get().updateProgress();
      }
      return;
    }

    // Check if data frame
    if (frameObj.sessionId && frameObj.frameNumber && frameObj.data) {
      const { sessionId, frameNumber, totalFrames, checksum, data } = frameObj;

      // Reject frames belonging to other sessions
      if (receiveSessionId && receiveSessionId !== sessionId) {
        set({ error: 'Session mismatch. Frame from different transfer rejected.' });
        return;
      }

      // Initialize session if a data frame is scanned before metadata
      if (!receiveSessionId) {
        set({
          receiveSessionId: sessionId,
          receiveFileInfo: {
            fileName: 'Unknown File',
            fileSize: 0,
            fileType: 'application/octet-stream',
            totalFrames: totalFrames,
            isCompressed: false,
            isEncrypted: false
          },
          receivedChunks: {},
          receivedFrames: new Set(),
          receivedChecksums: {},
          transferStartTime: Date.now(),
          error: null,
          statusMessage: 'Scanning frames...'
        });
      }

      // Ignore duplicate frames
      if (receivedFrames.has(frameNumber)) {
        return;
      }

      const newReceivedFrames = new Set(receivedFrames);
      newReceivedFrames.add(frameNumber);

      const newChunks = { ...receivedChunks, [frameNumber]: data };
      const newChecksums = { ...receivedChecksums, [frameNumber]: checksum };

      // Calculate transfer metrics
      const now = Date.now();
      const startTime = transferStartTime || now;
      const elapsedSec = (now - startTime) / 1000;
      const scanSpeed = elapsedSec > 0 ? (newReceivedFrames.size / elapsedSec) : 0;

      const totalToReceive = receiveFileInfo ? receiveFileInfo.totalFrames : totalFrames;
      const remainingFrames = totalToReceive - newReceivedFrames.size;
      const estTime = scanSpeed > 0 ? (remainingFrames / scanSpeed) : null;

      // Update status message dynamically
      let statusMsg = 'Scanning frames...';
      if (newReceivedFrames.size < totalToReceive && remainingFrames <= 10) {
        statusMsg = 'Waiting for missing frames...';
      }

      set({
        receivedChunks: newChunks,
        receivedFrames: newReceivedFrames,
        receivedChecksums: newChecksums,
        transferStartTime: startTime,
        scanSpeed: parseFloat(scanSpeed.toFixed(1)),
        estimatedTimeRemaining: estTime !== null ? Math.round(estTime) : null,
        statusMessage: statusMsg,
        error: null
      });

      get().updateProgress();

      // Trigger reconstruction if all chunks gathered
      if (newReceivedFrames.size === totalToReceive) {
        await get().reconstructAndFinalize(passwordInput);
      }
    }
  },

  updateProgress: () => {
    const { receivedFrames, receiveFileInfo } = get();
    if (!receiveFileInfo) {
      set({ progress: 0 });
      return;
    }
    const ratio = receivedFrames.size / receiveFileInfo.totalFrames;
    set({ progress: Math.min(Math.round(ratio * 100), 100) });
  },

  // Reconstruction pipeline via background worker
  reconstructAndFinalize: async (passwordInput = '') => {
    const { receiveFileInfo, receivedChunks, receivedChecksums } = get();
    if (!receiveFileInfo) return;

    set({ isReconstructing: true, error: null, statusMessage: 'Reconstructing file...' });

    const totalFrames = receiveFileInfo.totalFrames;
    const base64Chunks = [];
    const expectedChecksums = [];

    for (let i = 1; i <= totalFrames; i++) {
      base64Chunks.push(receivedChunks[i]);
      expectedChecksums.push(receivedChecksums[i]);
    }

    return new Promise((resolve) => {
      const worker = new Worker('/transferWorker.js');

      worker.postMessage({
        type: 'RECONSTRUCT',
        payload: {
          base64Chunks,
          expectedChecksums,
          receiveFileInfo,
          password: passwordInput
        }
      });

      worker.onmessage = (event) => {
        const { type, payload } = event.data;
        if (type === 'STATUS') {
          set({ statusMessage: payload });
        } else if (type === 'RECONSTRUCT_SUCCESS') {
          const { reconstructedBytes, fileType, fileName } = payload;

          const blob = new Blob([reconstructedBytes], { type: fileType });
          const url = URL.createObjectURL(blob);

          set({
            reconstructedFileUrl: url,
            reconstructedFileInfo: {
              name: fileName,
              size: reconstructedBytes.length,
              type: fileType
            },
            isComplete: true,
            isReconstructing: false,
            statusMessage: 'Transfer complete',
            error: null
          });
          worker.terminate();
          resolve();
        } else if (type === 'ERROR') {
          set({
            isReconstructing: false,
            statusMessage: '',
            error: payload
          });
          worker.terminate();
          resolve();
        }
      };

      worker.onerror = (err) => {
        set({
          isReconstructing: false,
          statusMessage: '',
          error: 'Reconstruction thread error'
        });
        worker.terminate();
        resolve();
      };
    });
  }
}));
