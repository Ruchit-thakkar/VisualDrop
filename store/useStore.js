import { create } from 'zustand';
import { generateFrames } from '../lib/chunker.js';
import { reconstructFile, createBlob } from '../lib/reconstruct.js';
import { compressData, decompressData } from '../lib/compressor.js';
import { encryptData, decryptData } from '../lib/crypto.js';

export const useStore = create((set, get) => ({
  // --- Sender State ---
  sessionId: '',
  currentFrame: 0, // 0-indexed index in qrFrames
  totalFrames: 0,
  fileInfo: null, // { name, size, type, isCompressed, isEncrypted }
  qrFrames: [], // array of JSON strings
  playState: 'idle', // 'idle' | 'playing' | 'paused'
  frameSpeed: 300, // ms
  qrSize: 350, // px
  chunkSize: 'medium', // 'small' | 'medium' | 'large'
  compression: true,
  encryption: false,
  encryptionPassword: '',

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

  // Playback controls
  startPlaying: () => set({ playState: 'playing' }),
  pausePlaying: () => set({ playState: 'paused' }),
  resumePlaying: () => set({ playState: 'playing' }),
  restartPlaying: () => set({ currentFrame: 0, playState: 'playing' }),
  setFrame: (index) => set({ currentFrame: index }),
  nextFrame: () => set((state) => {
    if (state.qrFrames.length === 0) return {};
    return { currentFrame: (state.currentFrame + 1) % state.qrFrames.length };
  }),

  // Reset sender
  resetSender: () => set({
    sessionId: '',
    currentFrame: 0,
    totalFrames: 0,
    fileInfo: null,
    qrFrames: [],
    playState: 'idle',
    encryptionPassword: ''
  }),

  // Prepare QR Sequence (Sender Pipeline)
  prepareTransfer: async (fileOrText) => {
    set({ playState: 'idle', currentFrame: 0, qrFrames: [], totalFrames: 0 });

    let binaryData;
    let fileName = '';
    let fileType = '';
    let fileSize = 0;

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
      binaryData = encoder.encode(fileOrText);
      fileSize = binaryData.length;
    }

    const { compression, encryption, encryptionPassword, chunkSize } = get();

    // 1. Convert to binary & Compress (if checked)
    let processedData = binaryData;
    let isCompressed = false;
    if (compression) {
      processedData = await compressData(binaryData);
      isCompressed = true;
    }

    // 2. Encrypt (if checked)
    let isEncrypted = false;
    if (encryption && encryptionPassword) {
      processedData = await encryptData(processedData, encryptionPassword);
      isEncrypted = true;
    }

    // Determine numerical chunk size
    let chunkBytes = 400; // Medium (default)
    if (chunkSize === 'small') chunkBytes = 150;
    if (chunkSize === 'large') chunkBytes = 800;

    // Generate Session ID
    const sessionId = Math.random().toString(36).substring(2, 11);

    // 3. Chunking & frame generation (Metadata in frame 0, data in 1..N)
    const frames = await generateFrames(processedData, fileName, fileType, fileSize, chunkBytes, sessionId);

    // Inject isCompressed and isEncrypted into Frame 0 (Metadata frame)
    const metadataObj = JSON.parse(frames[0]);
    metadataObj.isCompressed = isCompressed;
    metadataObj.isEncrypted = isEncrypted;
    frames[0] = JSON.stringify(metadataObj);

    set({
      sessionId,
      fileInfo: { name: fileName, size: fileSize, type: fileType, isCompressed, isEncrypted },
      qrFrames: frames,
      totalFrames: frames.length - 1, // data frames only
      currentFrame: 0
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
    transferStartTime: null
  }),

  // Add a scanned frame in Receiver
  addScannedFrame: async (frameString, passwordInput = '') => {
    let frameObj;
    try {
      frameObj = JSON.parse(frameString);
    } catch (e) {
      // Skip corrupted frames
      return;
    }

    const { receiveSessionId, receiveFileInfo, receivedChunks, receivedFrames, receivedChecksums, transferStartTime } = get();

    // Check if it is Metadata frame
    if (frameObj.fileName && frameObj.totalFrames !== undefined) {
      const frameSessionId = frameObj.sessionId || 'default-session';

      // If session is different, or not set, initialize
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
          // Keep existing chunks if they belong to this session, otherwise reset
          receivedChunks: receiveSessionId === frameSessionId ? receivedChunks : {},
          receivedFrames: receiveSessionId === frameSessionId ? receivedFrames : new Set(),
          receivedChecksums: receiveSessionId === frameSessionId ? receivedChecksums : {},
          transferStartTime: Date.now(),
          error: null
        });

        get().updateProgress();
      }
      return;
    }

    // It is a data frame
    if (frameObj.sessionId && frameObj.frameNumber && frameObj.data) {
      const { sessionId, frameNumber, totalFrames, checksum, data } = frameObj;

      // Handle session mismatch
      if (receiveSessionId && receiveSessionId !== sessionId) {
        set({ error: 'Session mismatch. Frame from different transfer.' });
        return;
      }

      // Initialize session if we scan a data frame first (so we don't block waiting for Frame 0)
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
          error: null
        });
      }

      // Check for duplicate frame
      if (receivedFrames.has(frameNumber)) {
        return; // Ignore duplicate
      }

      // Add to received chunks
      const newReceivedFrames = new Set(receivedFrames);
      newReceivedFrames.add(frameNumber);

      const newChunks = { ...receivedChunks, [frameNumber]: data };
      const newChecksums = { ...receivedChecksums, [frameNumber]: checksum };

      // Update transfer speed and estimated remaining time
      const now = Date.now();
      const startTime = transferStartTime || now;
      const elapsedSec = (now - startTime) / 1000;
      const scanSpeed = elapsedSec > 0 ? (newReceivedFrames.size / elapsedSec) : 0;

      const totalToReceive = receiveFileInfo ? receiveFileInfo.totalFrames : totalFrames;
      const remainingFrames = totalToReceive - newReceivedFrames.size;
      const estTime = scanSpeed > 0 ? (remainingFrames / scanSpeed) : null;

      set({
        receivedChunks: newChunks,
        receivedFrames: newReceivedFrames,
        receivedChecksums: newChecksums,
        transferStartTime: startTime,
        scanSpeed: parseFloat(scanSpeed.toFixed(1)),
        estimatedTimeRemaining: estTime !== null ? Math.round(estTime) : null,
        error: null
      });

      get().updateProgress();

      // Check if all frames received
      if (newReceivedFrames.size === totalToReceive) {
        // Trigger reconstruction!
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

  // Reconstruction pipeline (Receiver)
  reconstructAndFinalize: async (passwordInput = '') => {
    const { receiveFileInfo, receivedChunks, receivedChecksums } = get();
    if (!receiveFileInfo) return;

    set({ isReconstructing: true, error: null });

    try {
      const totalFrames = receiveFileInfo.totalFrames;
      const base64Array = [];
      const checksumArray = [];

      for (let i = 1; i <= totalFrames; i++) {
        base64Array.push(receivedChunks[i]);
        checksumArray.push(receivedChecksums[i]);
      }

      // 1. Reconstruct binary chunks and verify checksums
      let binaryData = await reconstructFile(base64Array, checksumArray);

      // 2. Decrypt if encrypted
      if (receiveFileInfo.isEncrypted) {
        if (!passwordInput) {
          set({
            isReconstructing: false,
            error: 'Decryption key required. Enter password to decrypt.'
          });
          return;
        }
        try {
          binaryData = await decryptData(binaryData, passwordInput);
        } catch (decryptErr) {
          set({
            isReconstructing: false,
            error: 'Failed to decrypt. Double check password!'
          });
          return;
        }
      }

      // 3. Decompress if compressed
      if (receiveFileInfo.isCompressed) {
        binaryData = await decompressData(binaryData);
      }

      // 4. Create Blob & Object URL
      const blob = createBlob(binaryData, receiveFileInfo.fileType);
      const url = URL.createObjectURL(blob);

      set({
        reconstructedFileUrl: url,
        reconstructedFileInfo: {
          name: receiveFileInfo.fileName,
          size: binaryData.length,
          type: receiveFileInfo.fileType
        },
        isComplete: true,
        isReconstructing: false,
        error: null
      });
    } catch (err) {
      console.error(err);
      set({
        isReconstructing: false,
        error: err.message || 'Reconstruction failed'
      });
    }
  }
}));
