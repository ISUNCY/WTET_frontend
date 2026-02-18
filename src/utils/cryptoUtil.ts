import CryptoJS from "crypto-js";

/**
 * 对字符串进行 SHA-1 加密
 * @param str 要加密的字符串
 * @returns 加密后的 SHA-1 哈希值
 */
export function encryptSHA1(str: string): string {
  return CryptoJS.SHA1(str).toString();
}
