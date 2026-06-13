// Web Worker for VisualDrop heavy operations: chunking, hashing, compression, encryption, and reconstruction.

self.onmessage = async (e) => {
  const { type, payload } = e.data;

  try {
    if (type === "GENERATE_FRAMES") {
      const { binaryData, fileName, fileType, fileSize, chunkSize, sessionId, compression, encryption, encryptionPassword } = payload;
      
      self.postMessage({ type: "STATUS", payload: "Compressing file..." });
      
      // 1. Compression
      let processedData = binaryData;
      let isCompressed = false;
      if (compression) {
        try {
          processedData = await compressData(binaryData);
          isCompressed = true;
        } catch (err) {
          console.error("Worker compression failed, using raw data:", err);
        }
      }

      // 2. Encryption
      let isEncrypted = false;
      if (encryption && encryptionPassword) {
        self.postMessage({ type: "STATUS", payload: "Encrypting payload..." });
        processedData = await encryptData(processedData, encryptionPassword);
        isEncrypted = true;
      }

      self.postMessage({ type: "STATUS", payload: "Generating QR sequence..." });

      // 3. Chunking & Hashing
      const totalLength = processedData.length;
      const totalFrames = Math.ceil(totalLength / chunkSize);
      const frames = [];

      // Frame 0: Metadata
      const metadataFrame = {
        fileName,
        fileType,
        fileSize,
        totalFrames,
        sessionId,
        isCompressed,
        isEncrypted
      };
      frames.push(JSON.stringify(metadataFrame));

      // Frame 1..N: Chunks
      for (let i = 0; i < totalFrames; i++) {
        const start = i * chunkSize;
        const end = Math.min(start + chunkSize, totalLength);
        const chunk = processedData.slice(start, end);
        const base64Chunk = uint8ArrayToBase64(chunk);
        
        // Calculate SHA-256 checksum
        const checksum = await calculateChecksum(chunk);

        const dataFrame = {
          sessionId,
          frameNumber: i + 1,
          totalFrames,
          checksum,
          data: base64Chunk
        };
        frames.push(JSON.stringify(dataFrame));
      }

      self.postMessage({
        type: "GENERATE_FRAMES_SUCCESS",
        payload: {
          frames,
          totalFrames,
          fileInfo: { name: fileName, size: fileSize, type: fileType, isCompressed, isEncrypted }
        }
      });
    }

    else if (type === "RECONSTRUCT") {
      const { base64Chunks, expectedChecksums, receiveFileInfo, password } = payload;
      
      self.postMessage({ type: "STATUS", payload: "Validating checksums & assembling..." });

      // 1. Decode & Verify checksums & Merge
      const binaryChunks = [];
      for (let i = 0; i < base64Chunks.length; i++) {
        const base64 = base64Chunks[i];
        if (!base64) {
          throw new Error(`Missing chunk at frame ${i + 1}`);
        }

        const binary = base64ToUint8Array(base64);

        if (expectedChecksums && expectedChecksums[i]) {
          const computed = await calculateChecksum(binary);
          if (computed !== expectedChecksums[i]) {
            throw new Error(`Integrity check failed at frame ${i + 1}`);
          }
        }
        binaryChunks.push(binary);
      }

      const totalLength = binaryChunks.reduce((acc, chunk) => acc + chunk.length, 0);
      let mergedBytes = new Uint8Array(totalLength);
      let offset = 0;
      for (const chunk of binaryChunks) {
        mergedBytes.set(chunk, offset);
        offset += chunk.length;
      }

      // 2. Decrypt
      if (receiveFileInfo.isEncrypted) {
        self.postMessage({ type: "STATUS", payload: "Decrypting file..." });
        if (!password) {
          throw new Error("Decryption key required");
        }
        mergedBytes = await decryptData(mergedBytes, password);
      }

      // 3. Decompress
      if (receiveFileInfo.isCompressed) {
        self.postMessage({ type: "STATUS", payload: "Decompressing file..." });
        mergedBytes = await decompressData(mergedBytes);
      }

      // Return reconstructed bytes
      self.postMessage({
        type: "RECONSTRUCT_SUCCESS",
        payload: {
          reconstructedBytes: mergedBytes,
          fileType: receiveFileInfo.fileType,
          fileName: receiveFileInfo.fileName
        }
      });
    }
  } catch (error) {
    self.postMessage({ type: "ERROR", payload: error.message || "Operation failed" });
  }
};

// --- Helper Functions in Worker ---

async function compressData(data) {
  const stream = new Response(data).body.pipeThrough(new CompressionStream("gzip"));
  const compressedBuffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(compressedBuffer);
}

async function decompressData(data) {
  const stream = new Response(data).body.pipeThrough(new DecompressionStream("gzip"));
  const decompressedBuffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(decompressedBuffer);
}

async function calculateChecksum(data) {
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

function uint8ArrayToBase64(uint8Array) {
  let binary = "";
  const len = uint8Array.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(uint8Array[i]);
  }
  return btoa(binary);
}

function base64ToUint8Array(base64) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function encryptData(data, password) {
  const encoder = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits", "deriveKey"]
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: 100000,
      hash: "SHA-256"
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"]
  );

  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    data
  );

  const cipherArray = new Uint8Array(ciphertext);
  const packed = new Uint8Array(salt.length + iv.length + cipherArray.length);
  packed.set(salt, 0);
  packed.set(iv, salt.length);
  packed.set(cipherArray, salt.length + iv.length);

  return packed;
}

async function decryptData(packedData, password) {
  const encoder = new TextEncoder();
  const salt = packedData.slice(0, 16);
  const iv = packedData.slice(16, 28);
  const ciphertext = packedData.slice(28);

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits", "deriveKey"]
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: 100000,
      hash: "SHA-256"
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );

  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    ciphertext
  );

  return new Uint8Array(decrypted);
}
