import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { login as loginApi } from "@/apis/Login/Login";
import type { LoginPayload } from "@/apis/Login/Login";
import { getToken, saveToken, clearToken } from "@/utils/tokenUtil";
import type { UserInfo } from "@/types/api";

export const useAuthStore = defineStore(
  "auth",
  () => {
    // 状态
    const token = ref<string>("");
    const userInfo = ref<UserInfo | null>(null);

    // 计算属性
    const isLoggedIn = computed(() => {
      return !!token.value && !!userInfo.value;
    });

    const hasToken = computed(() => {
      return !!token.value || !!getToken();
    });

    /**
     * 登录
     * @param payload 登录参数
     */
    async function login(payload: LoginPayload) {
      try {
        const response = await loginApi(payload);

        if (response.data.state === 200 && response.data.receive) {
          const { auth: userToken, ...userData } = response.data.receive;

          // 保存 token
          token.value = userToken;
          saveToken(userToken, 3600 * 4);

          // 保存用户信息（排除 createTime 和 updateTime）
          userInfo.value = {
            username: userData.username,
            nickname: userData.nickname,
          };

          return response.data.receive;
        } else {
          throw new Error(response.data.description || "登录失败");
        }
      } catch (error) {
        clearAuthState();
        throw error;
      }
    }

    /**
     * 登出
     */
    function logout() {
      clearAuthState();
    }

    /**
     * 清除认证状态
     */
    function clearAuthState() {
      token.value = "";
      userInfo.value = null;
      clearToken();
    }

    /**
     * 初始化认证状态（页面刷新时恢复）
     */
    async function initAuth() {
      const savedToken = getToken();
      console.log("savedToken: " + savedToken);
      if (savedToken) {
        token.value = savedToken;

        // 这里可以调用获取用户信息的接口
        // 如果后端提供了通过 token 获取用户信息的接口
        // await fetchUserInfo()

        // 暂时简单处理：如果有 token 但没有 userInfo，认为需要重新登录
        if (!userInfo.value) {
          clearAuthState();
          throw new Error("用户信息已过期，请重新登录");
        }
      } else {
        clearAuthState();
      }
    }

    /**
     * 更新用户信息（用于个人信息修改后的本地更新）
     * @param info 新的用户信息
     */
    function updateUserInfo(info: Partial<UserInfo>) {
      if (userInfo.value) {
        userInfo.value = {
          ...userInfo.value,
          ...info,
        };
      }
    }

    return {
      token,
      userInfo,
      isLoggedIn,
      hasToken,
      login,
      logout,
      clearAuthState,
      initAuth,
      updateUserInfo,
    };
  },
  {
    persist: true,
  },
);
