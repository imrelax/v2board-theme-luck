// 前端AES解密工具
// 使用Web Crypto API进行AES解密

// 将密钥字符串转换为CryptoKey
async function getDecryptionKey(keyString: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(keyString);
  
  // 使用SHA-256生成32字节密钥
  const hashBuffer = await crypto.subtle.digest('SHA-256', keyData);
  
  return await crypto.subtle.importKey(
    'raw',
    hashBuffer,
    { name: 'AES-CBC' },
    false,
    ['decrypt']
  );
}

// AES解密函数
export async function decrypt(encryptedData: string): Promise<string> {
  try {
    const parts = encryptedData.split(':');
    if (parts.length !== 2) {
      throw new Error('Invalid encrypted data format');
    }
    
    const iv = new Uint8Array(Buffer.from(parts[0], 'hex'));
    const encrypted = new Uint8Array(Buffer.from(parts[1], 'hex'));
    
    // 使用与服务器相同的密钥
    const keyString = 'v2board-secret-key'; // 与服务器保持一致
    const key = await getDecryptionKey(keyString);
    
    const decrypted = await crypto.subtle.decrypt(
      {
        name: 'AES-CBC',
        iv: iv
      },
      key,
      encrypted
    );
    
    const decoder = new TextDecoder();
    return decoder.decode(decrypted);
  } catch (error) {
    console.error('解密失败:', error);
    throw new Error('数据解密失败');
  }
}

// 检测是否支持Web Crypto API
export function isCryptoSupported(): boolean {
  return typeof crypto !== 'undefined' && 
         typeof crypto.subtle !== 'undefined' &&
         typeof crypto.subtle.decrypt === 'function';
}

// Buffer polyfill for browser
declare global {
  interface Window {
    Buffer: any;
  }
}

// 简单的Buffer实现用于浏览器
if (typeof window !== 'undefined' && !window.Buffer) {
  window.Buffer = {
    from: (data: string, encoding: string) => {
      if (encoding === 'hex') {
        const bytes = [];
        for (let i = 0; i < data.length; i += 2) {
          bytes.push(parseInt(data.substr(i, 2), 16));
        }
        return new Uint8Array(bytes);
      }
      return new TextEncoder().encode(data);
    }
  };
}
