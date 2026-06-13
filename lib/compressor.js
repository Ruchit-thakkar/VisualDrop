/**
 * Compresses a Uint8Array using native browser CompressionStream (gzip).
 * @param {Uint8Array} data
 * @returns {Promise<Uint8Array>}
 */
export async function compressData(data) {
  try {
    const stream = new Response(data).body.pipeThrough(new CompressionStream('gzip'));
    const compressedBuffer = await new Response(stream).arrayBuffer();
    return new Uint8Array(compressedBuffer);
  } catch (error) {
    console.error('Compression failed, falling back to raw data:', error);
    return data; // Fallback to raw data if compression is not supported or fails
  }
}

/**
 * Decompresses a gzip-compressed Uint8Array using native browser DecompressionStream.
 * @param {Uint8Array} data
 * @returns {Promise<Uint8Array>}
 */
export async function decompressData(data) {
  try {
    const stream = new Response(data).body.pipeThrough(new DecompressionStream('gzip'));
    const decompressedBuffer = await new Response(stream).arrayBuffer();
    return new Uint8Array(decompressedBuffer);
  } catch (error) {
    console.error('Decompression failed, returning raw data:', error);
    return data;
  }
}
