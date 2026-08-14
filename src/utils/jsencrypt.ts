import CryptoJS from 'crypto-js';
import { JSEncrypt } from 'jsencrypt';
// 密钥对生成 http://web.chacuo.net/netrsakeypair

const publicKey = import.meta.env.VITE_APP_RSA_PUBLIC_KEY;
const VITE_APP_ENV = import.meta.env.VITE_APP_ENV;
// 前端不建议存放私钥 不建议解密数据 因为都是透明的意义不大
const privateKey = import.meta.env.VITE_APP_RSA_PRIVATE_KEY;

const fileKey = import.meta.env.VITE_APP_FILE_PRIVATE_KEY;

// 加密
export const encrypt = (txt: string) => {
  const encryptor = new JSEncrypt();
  encryptor.setPublicKey(publicKey); // 设置公钥
  return encryptor.encrypt(txt); // 对数据进行加密
};

// 解密
export const decrypt = (txt: string) => {
  const encryptor = new JSEncrypt();
  encryptor.setPrivateKey(privateKey); // 设置私钥
  return encryptor.decrypt(txt); // 对数据进行解密
};

// 解密文件
export const defile = (txt: string) => {
  if (!txt) return '';
  const key = CryptoJS.enc.Utf8.parse(fileKey);
  const decrypted = CryptoJS.AES.decrypt(txt, key, {
    mode: CryptoJS.mode.ECB, // 确保与后端一致的加密模式
    padding: CryptoJS.pad.Pkcs7, // 确保与后端一致的填充方式
  });
  const url = decrypted.toString(CryptoJS.enc.Utf8);
  return url == '' || !url ? url : ensureHttps(decrypted.toString(CryptoJS.enc.Utf8));
};

// AES加密
export const aesEncrypt = (data: string) => {
  const key = CryptoJS.enc.Utf8.parse(fileKey);
  const encrypted = CryptoJS.AES.encrypt(data, key, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
  });
  return encrypted.toString();
  // return CryptoJS.enc.Base64.stringify(encrypted.ciphertext);
};

// AES解密
export const aesDecrypt = (data: string) => {
  const key = CryptoJS.enc.Utf8.parse(fileKey);
  const decrypted = CryptoJS.AES.decrypt(data, key, {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
  });
  return decrypted.toString(CryptoJS.enc.Utf8);
};

function ensureHttps(urlString: string) {
  //协议处理
  const url = new URL(urlString);
  if (url.protocol === 'http:') {
    if (VITE_APP_ENV === 'development') {
      url.protocol = 'http:';
    } else {
      url.protocol = 'https:';
    }
  }
  return url.toString();
}
