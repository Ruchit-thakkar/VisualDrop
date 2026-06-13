import { base64ToUint8Array } from './chunker.js';
import { calculateChecksum } from './checksum.js';

/**
 * Reconstructs the complete file binary data from an array of base64 chunks.
 * It decodes base64 strings, verifies each chunk's SHA-256 integrity, and merges them.
 * @param {string[]} base64Chunks - Array of base64 data chunks indexed by (frameNumber - 1)
 * @param {string[]} expectedChecksums - Array of expected checksums corresponding to chunks
 * @returns {Promise<Uint8Array>} Complete binary file data
 */
export async function reconstructFile(base64Chunks, expectedChecksums) {
  const binaryChunks = [];

  for (let i = 0; i < base64Chunks.length; i++) {
    const base64 = base64Chunks[i];
    if (!base64) {
      throw new Error(`Missing chunk at frame ${i + 1}`);
    }

    const binary = base64ToUint8Array(base64);

    // Verify chunk integrity
    if (expectedChecksums && expectedChecksums[i]) {
      const computed = await calculateChecksum(binary);
      if (computed !== expectedChecksums[i]) {
        throw new Error(`Integrity check failed at frame ${i + 1}. Expected ${expectedChecksums[i]}, got ${computed}`);
      }
    }

    binaryChunks.push(binary);
  }

  // Calculate total buffer length
  const totalLength = binaryChunks.reduce((acc, chunk) => acc + chunk.length, 0);
  const reconstructedBytes = new Uint8Array(totalLength);

  // Merge chunk bytes
  let offset = 0;
  for (const chunk of binaryChunks) {
    reconstructedBytes.set(chunk, offset);
    offset += chunk.length;
  }

  return reconstructedBytes;
}

/**
 * Creates a downloadable Blob and object URL from reconstructed binary data.
 * @param {Uint8Array} binaryData
 * @param {string} fileType - MIME type of the file
 * @returns {Blob}
 */
export function createBlob(binaryData, fileType) {
  return new Blob([binaryData], { type: fileType });
}
