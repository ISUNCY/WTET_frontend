// Token 管理常量 (使用 const 定义，不再导出)
const TOKEN_KEY = "blue_shark_token";
const TOKEN_EXPIRES_KEY = "blue_shark_token_expires";

/**
 * 保存登录令牌
 * @param token 令牌
 * @param expiresIn 过期时间(秒) - 可选
 */
export function saveToken(token: string, expiresIn?: number): void {
  localStorage.setItem(TOKEN_KEY, token);

  if (expiresIn) {
    const expiresTime = Date.now() + expiresIn * 1000;
    localStorage.setItem(TOKEN_EXPIRES_KEY, expiresTime.toString());
  }
}

/**
 * 获取保存的令牌
 */
export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

/**
 * 检查 token 是否过期
 */
export function isTokenExpired(): boolean {
  const expiresTime = localStorage.getItem(TOKEN_EXPIRES_KEY);
  if (!expiresTime) return false;

  return Date.now() > parseInt(expiresTime);
}

/**
 * 清除登录令牌
 */
export function clearToken(): void {
  console.log("清除令牌");
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TOKEN_EXPIRES_KEY);
}
