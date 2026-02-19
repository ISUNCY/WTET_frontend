import request from "@/utils/request";
import { encryptSHA1 } from "@/utils/cryptoUtil";
import type { ApiResponse, LoginResponseData } from "@/types/api";

export interface LoginPayload {
  username: string;
  password: string;
}

// 复用 LoginResponseData
export type LoginResponse = LoginResponseData;

/**
 * 用户登录 - 后端 /api/user/login
 * 密码在发送前会进行 SHA-1 加密
 */
export function login(payload: LoginPayload) {
  const encryptedPayload = {
    ...payload,
    password: encryptSHA1(payload.password),
  };
  return request.post<ApiResponse<LoginResponse>>("/user/login", encryptedPayload);
}

export interface RegisterPayload {
  username: string;
  nickname: string;
  password: string;
}

/**
 * 用户注册 - 后端 /api/user/register
 * 密码在发送前会进行 SHA-1 加密
 * @param payload
 */
export function register(payload: RegisterPayload) {
  const encryptedPayload = {
    username: payload.username,
    nickname: payload.nickname,
    password: encryptSHA1(payload.password),
  };
  return request.post<ApiResponse<string>>("/user/register", encryptedPayload);
}
