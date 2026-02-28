<template>
  <div class="user-login" :class="{ leave: isLeaving }">
    <div class="title-handwritten">命运食之门</div>
    <div class="login-form">
      <n-tabs type="line" animated size="large" :tabs-padding="20" pane-style="padding: 20px 0;">
        <n-tab-pane name="login" tab="登录">
          <n-form ref="loginFormRef" :model="loginFormValue" :rules="loginRules" label-placement="left" label-width="80px"
              require-mark-placement="right-hanging">
              <n-form-item label="用户名" path="username">
                  <n-input size="large" round v-model:value="loginFormValue.username" placeholder="用户名" />
              </n-form-item>
              <n-form-item label="密码" path="password">
                  <n-input size="large" round v-model:value="loginFormValue.password" placeholder="密码" type="password" />
              </n-form-item>
              <n-form-item>
                  <n-button type="default" @click="handleLogin" :loading="loginLoading">登录</n-button>
              </n-form-item>
          </n-form>
        </n-tab-pane>

        <n-tab-pane name="register" tab="注册">
          <n-form ref="registerFormRef" :model="registerFormValue" :rules="registerRules" label-placement="left" label-width="90px"
              require-mark-placement="right-hanging">
              <n-form-item label="用户名" path="username">
                  <n-input size="large" round v-model:value="registerFormValue.username" placeholder="用户名" />
              </n-form-item>
              <n-form-item label="昵称" path="nickname">
                  <n-input size="large" round v-model:value="registerFormValue.nickname" placeholder="昵称" />
              </n-form-item>
              <n-form-item label="密码" path="password">
                  <n-input size="large" round v-model:value="registerFormValue.password" placeholder="密码" type="password" />
              </n-form-item>
              <n-form-item label="确认密码" path="confirmPassword">
                  <n-input size="large" round v-model:value="registerFormValue.confirmPassword" placeholder="确认密码" type="password" />
              </n-form-item>
              <n-form-item>
                  <n-button type="default" @click="handleRegister">注册</n-button>
              </n-form-item>
          </n-form>
        </n-tab-pane>
      </n-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useAuthStore } from "@/stores/auth";
import { useRouter } from "vue-router";
import { NInput, NButton, NForm, NFormItem, NTabs, NTabPane, useMessage, type FormInst } from "naive-ui";
import { register as registerApi} from "@/apis/Login/Login";

const authStore = useAuthStore();
const router = useRouter();
const message = useMessage();
const loginFormRef = ref<FormInst | null>(null);
const registerFormRef = ref<FormInst | null>(null);

// 登录加载状态（防止重复提交）
const loginLoading = ref(false);
// 页面离开动画状态
const isLeaving = ref(false);

// 登录表单数据
const loginFormValue = ref({
  username: "",
  password: "",
});

// 注册表单数据
const registerFormValue = ref({
  username: "",
  nickname: "",
  password: "",
  confirmPassword: "",
});

// 登录表单验证规则
const loginRules = {
  username: [
    { required: true, message: "请输入用户名", trigger: "blur" },
    { min: 3, max: 20, message: "用户名长度应在 3-20 字符之间", trigger: "blur" },
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 6, max: 20, message: "密码长度应在 6-20 字符之间", trigger: "blur" },
  ],
};

// 注册表单验证规则
const registerRules = {
  username: [
    { required: true, message: "请输入用户名", trigger: "blur" },
    { min: 3, max: 20, message: "用户名长度应在 3-20 字符之间", trigger: "blur" },
  ],
  nickname: [
    { required: true, message: "请输入昵称", trigger: "blur" },
    { min: 2, max: 20, message: "昵称长度应在 2-20 字符之间", trigger: "blur" },
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 6, max: 20, message: "密码长度应在 6-20 字符之间", trigger: "blur" },
  ],
  confirmPassword: [
    { required: true, message: "请确认密码", trigger: "blur" },
    {
      /* eslint-disable */
      validator: (rule: any, value: string) => {
        return value === registerFormValue.value.password;
      },
      message: "两次输入的密码不一致",
      trigger: ["blur", "password-input"],
    },
  ],
};

// 登录处理
const handleLogin = async () => {
  if (loginLoading.value) return; // 防止重复点击
  try {
    loginFormRef.value?.validate(async (errors) => {
      if (!errors) {
        loginLoading.value = true;
        const receive = await authStore.login({
          username: loginFormValue.value.username,
          password: loginFormValue.value.password,
        });
        if (receive != null) {
          message.info("登录成功！");
          // 触发页面向上消失动画
          isLeaving.value = true;
          // 等待动画完成后跳转（与CSS过渡时间一致）
          setTimeout(() => {
            router.push({ name: "Home" });
          }, 500);
        } else {
          loginLoading.value = false;
        }
      }
    });
  } catch (error) {
    message.error("登录失败!:" + (error as Error).message);
    console.error("Login failed:", error);
    loginLoading.value = false;
  }
};

// 注册处理
const handleRegister = async () => {
  try {
    registerFormRef.value?.validate(async (errors) => {
      if (!errors) {
        try {
          const res = await registerApi({
            username: registerFormValue.value.username,
            nickname: registerFormValue.value.nickname,
            password: registerFormValue.value.password,
          });
        } catch (error: any) {
          message.error("注册失败!:" + error.message);
          return;
        }
        message.success("注册成功！请登录。");
        // 清空注册表单
        registerFormValue.value = {
          username: "",
          nickname: "",
          password: "",
          confirmPassword: "",
        };
      }
    });
  } catch (error) {
    console.error("Register failed:", error);
  }
};
</script>

<style scoped>
.user-login {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  min-height: 100vh;
  background: linear-gradient(145deg, #FFE5B4 0%, #FFF6E9 100%);
  position: relative;
  overflow: hidden;
  /* 添加过渡动画 */
  transition: transform 0.5s ease, opacity 0.5s ease;
}

/* 离开动画状态：向上移动并淡出 */
.user-login.leave {
  transform: translateY(-100vh);
  opacity: 0;
}

.title-handwritten {
  font-family: 'Dancing Script', '华文楷体', 'KaiTi', cursive;
  font-size: clamp(3.5rem, 15vw, 8rem);
  font-weight: 700;
  color: #B45F3A;
  text-align: center;
  text-shadow: 3px 3px 0 rgba(255, 235, 200, 0.8),
               6px 6px 0 rgba(180, 95, 58, 0.1);
  letter-spacing: 2px;
  margin: 0;
  line-height: 1.2;
  padding: 2rem 0;
  position: relative;
  animation: fadeInSoft 1.2s ease-out;
}

@keyframes fadeInSoft {
  0% { opacity: 0; transform: translateY(20px); }
  100% { opacity: 1; transform: translateY(0); }
}

.login-form {
  width: min(90%, 400px);
  background: rgba(255, 245, 235, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-radius: 40px;
  padding: 2.5rem 2rem;
  box-shadow:
    0 20px 40px rgba(180, 95, 58, 0.15),
    inset 0 1px 2px rgba(255, 255, 255, 0.8),
    inset 0 -2px 2px rgba(180, 95, 58, 0.05);
  border: 1px solid rgba(255, 245, 220, 0.8);
  animation: slideUp 0.6s ease-out 0.3s both;
  margin: 1rem;
}

:deep(.n-tabs) {
  --n-tab-text-color-active: #B45F3A !important;
  --n-bar-color: #B45F3A !important;
  --n-tab-text-color-hover: #C46F4A !important;
  --n-tab-text-color: #8B5A3A !important;
  --n-tab-font-size: 1.1rem !important;
  --n-tab-font-weight: 600 !important;
}

:deep(.n-tabs-nav) {
  margin-bottom: 20px !important;
}

:deep(.n-form-item) {
  margin-bottom: 0.3rem;
}

:deep(.n-form-item-label) {
  font-family: 'Quicksand', 'PingFang SC', sans-serif;
  font-weight: 600;
  color: #8B5A3A !important;
  font-size: 1rem;
  padding-bottom: 4px;
}

:deep(.n-input) {
  --n-border-radius: 30px !important;
  --n-color: rgba(255, 250, 240, 0.9) !important;
  --n-border: 2px solid rgba(180, 95, 58, 0.15) !important;
  --n-text-color: #5C3E2B !important;
  --n-caret-color: #B45F3A !important;
  transition: all 0.2s ease;
}

:deep(.n-input:hover) {
  --n-border: 2px solid rgba(180, 95, 58, 0.4) !important;
  transform: translateY(-2px);
}

:deep(.n-input:focus-within) {
  --n-border: 2px solid #B45F3A !important;
  box-shadow: 0 0 0 4px rgba(180, 95, 58, 0.1) !important;
}

:deep(.n-button) {
  --n-color: #B45F3A !important;
  --n-color-hover: #C46F4A !important;
  --n-color-pressed: #9F4F2A !important;
  --n-border-radius: 30px !important;
  --n-height: 48px !important;
  --n-font-size: 1.1rem !important;
  --n-font-weight: 600 !important;
  --n-text-color: white !important;
  --n-text-color-hover: white !important;
  width: 100%;
  margin-top: 1rem;
  box-shadow: 0 8px 16px rgba(180, 95, 58, 0.25);
  transition: all 0.2s ease !important;
  letter-spacing: 1px;
}

:deep(.n-button:hover) {
  transform: translateY(-3px);
  box-shadow: 0 12px 20px rgba(180, 95, 58, 0.35);
}

:deep(.n-button:active) {
  transform: translateY(-1px);
  box-shadow: 0 5px 12px rgba(180, 95, 58, 0.3);
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

:deep(.n-input) {
  --n-border: 2px solid rgba(180, 95, 58, 0.15) !important;
  --n-border-hover: 2px solid rgba(180, 95, 58, 0.4) !important;
  --n-border-focus: 2px solid #B45F3A !important;
  --n-box-shadow-focus: none !important;
  --n-caret-color: #B45F3A !important;
}

:deep(.n-input:focus-within) {
  box-shadow: 0 0 0 4px rgba(180, 95, 58, 0.1) !important;
}

:deep(.n-input__icon) {
  color: #B45F3A !important;
}

:deep(.n-button) {
  --n-color: #B45F3A !important;
  --n-color-hover: #C46F4A !important;
  --n-color-pressed: #9F4F2A !important;
  --n-color-focus: #B45F3A !important;
  --n-text-color: white !important;
  --n-text-color-hover: white !important;
  --n-text-color-pressed: white !important;
  --n-text-color-focus: white !important;
  --n-border: none !important;
  --n-border-hover: none !important;
  --n-border-pressed: none !important;
  --n-border-focus: none !important;
  --n-box-shadow: none !important;
  --n-box-shadow-focus: none !important;
  box-shadow: 0 8px 16px rgba(180, 95, 58, 0.25) !important;
}

:deep(.n-button:hover) {
  box-shadow: 0 12px 20px rgba(180, 95, 58, 0.35) !important;
}

:deep(.n-button:focus) {
  outline: none !important;
  box-shadow: 0 0 0 4px rgba(180, 95, 58, 0.15) !important;
}

:deep(.n-button:active) {
  box-shadow: 0 5px 12px rgba(180, 95, 58, 0.3) !important;
}
</style>
