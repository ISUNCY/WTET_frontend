import axios from "axios";
import type { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from "axios";
import { getToken, isTokenExpired } from "@/utils/tokenUtil";
import type { CustomError } from "@/types/error";

// 创建axios实例，命名为service -
// 开发环境指向后端服务：本机8080端口
const service: AxiosInstance = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.DEV ? "http://localhost:8080/api" : "/api"),
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// 请求拦截器
service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getToken();

    // 检查 token 是否过期
    if (token && isTokenExpired()) {
      // 动态导入避免循环依赖
      import("@/stores/auth").then(({ useAuthStore }) => {
        const authStore = useAuthStore();
        authStore.clearAuthState();
      });

      // 动态导入路由
      import("@/router").then(({ default: router }) => {
        router.push({ name: "Login" });
      });

      return Promise.reject(new Error("Token 已过期"));
    }

    // 自动注入 token（此处格式与后端要求匹配）
    if (token) {
      config.headers["Authentication"] = token;
    }

    return config;
  },
  (error: AxiosError) => {
    console.error("请求错误:", error);
    return Promise.reject(error);
  },
);

// 响应拦截器
service.interceptors.response.use(
  (response: AxiosResponse) => {
    // 可以在这里统一处理响应数据
    const { data } = response;

    // 如果后端返回的state不是成功状态,统一处理响应为接口错误
    if (data.state && data.state !== 200) {
      console.error("接口错误:", data.description || "请求失败");
      // 创建包含后端返回信息的错误对象
      const error = new Error(data.description || "请求失败") as CustomError;
      error.response = { data }; // 保留完整的后端响应数据，便于后续视图层展示提示信息
      return Promise.reject(error);
    }

    return response;
  },
  (error: AxiosError) => {
    console.error("响应错误:", error);

    // 处理 401 未授权错误
    if (error.response?.status === 401) {
      // 动态导入避免循环依赖
      import("@/stores/auth").then(({ useAuthStore }) => {
        const authStore = useAuthStore();
        authStore.clearAuthState();
      });

      // 动态导入路由
      import("@/router").then(({ default: router }) => {
        // 避免在登录页面重复跳转
        if (router.currentRoute.value.name !== "Login") {
          router.push({
            name: "Login",
            query: { redirect: router.currentRoute.value.fullPath },
          });
        }
      });
    }

    return Promise.reject(error);
  },
);

export default service;
