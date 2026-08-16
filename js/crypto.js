// Web Crypto API implementation of AES-256-GCM compatible with Android EncryptionUtils.kt

const KEY_BYTES = new Uint8Array([
  0x48, 0x6f, 0x72, 0x61, 0x43, 0x6f, 0x6d, 0x70,
  0x61, 0x6e, 0x69, 0x6f, 0x6e, 0x4b, 0x65, 0x79,
  0x31, 0x32, 0x33, 0x5f, 0x53, 0x65, 0x63, 0x72,
  0x65, 0x74, 0x5f, 0x4b, 0x65, 0x79, 0x5f, 0x21
]);

let cachedCryptoKey = null;

async function getCryptoKey() {
  if (!cachedCryptoKey) {
    cachedCryptoKey = await window.crypto.subtle.importKey(
      'raw',
      KEY_BYTES,
      { name: 'AES-GCM' },
      false,
      ['encrypt', 'decrypt']
    );
  }
  return cachedCryptoKey;
}

export async function encryptKundaliData(plainText) {
  const key = await getCryptoKey();
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const encodedText = new TextEncoder().encode(plainText);

  const encryptedBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv,
      tagLength: 128
    },
    key,
    encodedText
  );

  const encryptedBytes = new Uint8Array(encryptedBuffer);
  const combined = new Uint8Array(iv.length + encryptedBytes.length);
  combined.set(iv, 0);
  combined.set(encryptedBytes, iv.length);

  let binary = '';
  const len = combined.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(combined[i]);
  }
  return btoa(binary);
}

export async function decryptKundaliData(base64Data) {
  try {
    const cleanBase64 = base64Data.replace(/[\r\n\s]+/g, '');
    const binary = atob(cleanBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    if (bytes.length < 12) {
      throw new Error('Data too short');
    }

    const iv = bytes.slice(0, 12);
    const ciphertext = bytes.slice(12);
    const key = await getCryptoKey();

    const decryptedBuffer = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv,
        tagLength: 128
      },
      key,
      ciphertext
    );

    return new TextDecoder().decode(decryptedBuffer);
  } catch (err) {
    throw new Error('Failed to decrypt data: ' + (err.message || 'Invalid format'));
  }
}
