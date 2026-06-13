/**
 * Encrypts data using AES-GCM 256-bit key derived from password.
 * @param {Uint8Array} data - Raw binary data
 * @param {string} password - User password
 * @returns {Promise<Uint8Array>} Packed format: [16 bytes salt][12 bytes IV][ciphertext]
 */
export async function encryptData(data, password) {
  const encoder = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits', 'deriveKey']
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );

  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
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

/**
 * Decrypts AES-GCM 256-bit packed data using a password.
 * @param {Uint8Array} packedData - Packed format: [16 bytes salt][12 bytes IV][ciphertext]
 * @param {string} password - User password
 * @returns {Promise<Uint8Array>} Decrypted binary data
 */
export async function decryptData(packedData, password) {
  const encoder = new TextEncoder();
  const salt = packedData.slice(0, 16);
  const iv = packedData.slice(16, 28);
  const ciphertext = packedData.slice(28);

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits', 'deriveKey']
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertext
  );

  return new Uint8Array(decrypted);
}
