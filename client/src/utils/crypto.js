/**
 * 客户端加密工具 - AES-256-GCM
 * 使用 Web Crypto API 进行端到端加密
 */

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

/**
 * 生成加密密钥
 * @param {string} userKey - 用户密钥
 * @returns {Promise<CryptoKey>} 加密密钥
 */
export async function generateKey(userKey) {
  const keyData = textEncoder.encode(userKey.padEnd(32, '0').slice(0, 32));
  return await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * 加密文本
 * @param {string} plaintext - 明文
 * @param {string} userKey - 用户密钥
 * @returns {Promise<string>} 加密后的Base64字符串
 */
export async function encryptText(plaintext, userKey) {
  try {
    const key = await generateKey(userKey);
    const iv = crypto.getRandomValues(new Uint8Array(12));

    const encryptedData = await crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv
      },
      key,
      textEncoder.encode(plaintext)
    );

    // 将IV和加密数据合并
    const combined = new Uint8Array(iv.length + encryptedData.byteLength);
    combined.set(iv);
    combined.set(new Uint8Array(encryptedData), iv.length);

    // 返回Base64编码
    return btoa(String.fromCharCode(...combined));
  } catch (error) {
    console.error('加密失败:', error);
    throw new Error('加密失败');
  }
}

/**
 * 解密文本
 * @param {string} ciphertext - 加密的Base64字符串
 * @param {string} userKey - 用户密钥
 * @returns {Promise<string>} 解密后的明文
 */
export async function decryptText(ciphertext, userKey) {
  try {
    const key = await generateKey(userKey);

    // Base64解码
    const combined = Uint8Array.from(atob(ciphertext), c => c.charCodeAt(0));

    // 提取IV和加密数据
    const iv = combined.slice(0, 12);
    const data = combined.slice(12);

    const decryptedData = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv
      },
      key,
      data
    );

    return textDecoder.decode(decryptedData);
  } catch (error) {
    console.error('解密失败:', error);
    throw new Error('解密失败，请检查用户密钥是否正确');
  }
}

/**
 * 检查浏览器是否支持加密功能
 */
export function isCryptoSupported() {
  return !!(window.crypto && window.crypto.subtle);
}
