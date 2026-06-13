/**
 * Computes a SHA-256 checksum hash of a given Uint8Array or ArrayBuffer.
 * @param {Uint8Array|ArrayBuffer} data
 * @returns {Promise<string>} Hex representation of the SHA-256 hash
 */
export async function calculateChecksum(data) {
  try {
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
  } catch (error) {
    console.error('Checksum calculation failed:', error);
    // Simple fallback hash if Web Crypto fails or in unsecure context
    let hash = 0;
    const view = new Uint8Array(data);
    for (let i = 0; i < view.length; i++) {
      hash = (hash << 5) - hash + view[i];
      hash |= 0; // Convert to 32bit integer
    }
    return 'fallback-' + Math.abs(hash).toString(16);
  }
}
