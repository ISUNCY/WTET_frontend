import type { ApiResponse } from "./api";

export interface CustomError extends Error {
  response?: {
    data?: ApiResponse<unknown>;
  };
}

//类型守卫：判断是否为 CustomError 类型
export function isCustomError(error: unknown): error is CustomError {
  return error instanceof Error && "response" in error;
}
