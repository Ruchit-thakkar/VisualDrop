import { calculateChecksum } from './checksum.js';

/**
 * Converts a Uint8Array to a Base64 string in a chunk-safe way.
 * @param {Uint8Array} uint8Array
 * @returns {string}
 */
export function uint8ArrayToBase64(uint8Array) {
  let binary = '';
  const len = uint8Array.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(uint8Array[i]);
  }
  return btoa(binary);
}

/**
 * Converts a Base64 string back to a Uint8Array.
 * @param {string} base64
 * @returns {Uint8Array}
 */
export function base64ToUint8Array(base64) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Generates the sequence of QR frame contents (as JSON strings).
 * @param {Uint8Array} fileData - The compressed or raw file binary data
 * @param {string} fileName - Original file name
 * @param {string} fileType - Original MIME type
 * @param {number} fileSize - Original file size in bytes
 * @param {number} chunkSize - Targeted chunk size in bytes (e.g. 200, 400, 800)
 * @param {string} sessionId - Unique session ID for the transmission
 * @returns {Promise<string[]>} Array of JSON strings to be encoded into QR codes. Frame 0 is metadata, 1..N are chunks.
 */
export async function generateFrames(fileData, fileName, fileType, fileSize, chunkSize, sessionId) {
  const totalLength = fileData.length;
  const totalFrames = Math.ceil(totalLength / chunkSize);
  const frames = [];

  // Frame 0: Metadata
  const metadataFrame = {
    fileName,
    fileType,
    fileSize,
    totalFrames,
    sessionId // include session ID to help receiver sync
  };
  frames.push(JSON.stringify(metadataFrame));

  // Frame 1 to totalFrames: Data chunks
  for (let i = 0; i < totalFrames; i++) {
    const start = i * chunkSize;
    const end = Math.min(start + chunkSize, totalLength);
    const chunk = fileData.slice(start, end);
    const base64Chunk = uint8ArrayToBase64(chunk);
    
    // Calculate checksum of the binary chunk
    const checksum = await calculateChecksum(chunk);

    const dataFrame = {
      sessionId,
      frameNumber: i + 1, // 1-indexed
      totalFrames,
      checksum,
      data: base64Chunk
    };
    frames.push(JSON.stringify(dataFrame));
  }

  return frames;
}
