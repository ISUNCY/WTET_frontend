import request from "@/utils/request";
import type { ApiResponse } from "@/types/api";
import { encryptSHA1 } from "@/utils/cryptoUtil";

export interface UserInfoUpdatePayload {
  nickname: string;
  weight: number;
  height: number;
  preference: string;
}

export function updateUserInfo(payload: UserInfoUpdatePayload) {
  return request.post<ApiResponse<string>>("/user/update", payload);
}

export interface UserPassUpdatePayload {
  oldPass: string;
  newPass: string;
}

export function updateUserPass(payload: UserPassUpdatePayload) {
  payload.oldPass = encryptSHA1(payload.oldPass);
  payload.newPass = encryptSHA1(payload.newPass);
  return request.post<ApiResponse<string>>("/user/updatePass", payload);
}

export interface UserInfo {
  nickname: string;
  weight: number;
  height: number;
  preference: string;
}

export function getUserInfo() {
  return request.get<ApiResponse<UserInfoUpdatePayload>>("/user/info");
}
