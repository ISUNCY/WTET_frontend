//响应信息接口
export interface ApiResponse<T = unknown> {
  state: number; //状态码
  description: string; //响应信息
  receive: T; //返回的数据
}

//分页信息接口
export interface PageData<T = unknown> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

//响应错误信息接口
export interface ApiError {
  code: number;
  message: string;
  details?: unknown;
}

//用户信息接口
export interface UserInfo {
  username: string;
  nickname: string;
}

export interface LoginResponseData {
  auth: string;
  username: string;
  nickname: string;
}
