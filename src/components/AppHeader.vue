<template>
  <nav class="navbar">
    <div class="nav-container">
      <div class="nav-logo">
        <img src="/icon.ico" alt="logo" class="logo-icon" />
        <router-link to="/" class="logo-text">命运食之门</router-link>
      </div>
      <ul class="nav-menu">
        <li class="nav-item">
          <router-link to="/" class="nav-link" active-class="active">首页</router-link>
        </li>
        <li class="nav-item">
          <router-link to="/dish-management" class="nav-link" active-class="active">菜品管理</router-link>
        </li>
        <li class="nav-item">
          <router-link to="/analysis" class="nav-link" active-class="active">饮食分析</router-link>
        </li>
        <li class="nav-item">
          <router-link to="/user-info" class="nav-link" active-class="active">个人中心</router-link>
        </li>
      </ul>

      <!-- 用户下拉菜单 -->
      <div class="nav-user">
        <n-dropdown
          :options="dropdownOptions"
          placement="bottom-end"
          @select="handleDropdownSelect"
        >
          <div class="user-trigger">
            <n-avatar
              round
              :size="36"
              :style="{ backgroundColor: '#B45F3A', color: 'white' }"
            >
              {{ avatarText }}
            </n-avatar>
            <span class="user-nickname" v-if="isLoggedIn">
              {{ authStore.userInfo?.nickname }}
            </span>
            <span v-else class="user-nickname">未登录</span>
          </div>
        </n-dropdown>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { useAuthStore } from "@/stores/auth";
import { NDropdown, NAvatar } from "naive-ui";
import { computed } from "vue";
import { useRouter } from "vue-router";

const authStore = useAuthStore();
const router = useRouter();

// 是否登录
const isLoggedIn = computed(() => !!authStore.token); // 假设 token 存在表示已登录

// 头像显示的文本（昵称首字母或默认图标）
const avatarText = computed(() => {
  if (isLoggedIn.value && authStore.userInfo?.nickname) {
    return authStore.userInfo.nickname.charAt(0).toUpperCase();
  }
  return "?";
});

// 下拉菜单选项
const dropdownOptions = computed(() => {
  if (isLoggedIn.value) {
    return [
      {
        label: "个人中心",
        key: "profile",
      },
      {
        label: "退出登录",
        key: "logout",
      },
    ];
  } else {
    return [
      {
        label: "登录",
        key: "login",
      },
      {
        label: "注册",
        key: "register",
      },
    ];
  }
});

// 处理下拉菜单选择
const handleDropdownSelect = (key: string) => {
  switch (key) {
    case "login":
      router.push({ name: "Login" }); // 根据实际路由名称调整
      break;
    case "register":
      router.push({ name: "Register" });
      break;
    case "profile":
      router.push({ name: "UserInfo" }); // 个人中心路由
      break;
    case "logout":
      handleLogout();
      break;
    default:
      break;
  }
};

// 退出登录逻辑
const handleLogout = async () => {
  try {
    await authStore.logout(); // 假设 store 中有 logout 方法
    router.push({ name: "Login" });
  } catch (error) {
    console.error("Logout failed:", error);
  }
};
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  width: 100%;
  background: rgba(255, 245, 235, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(255, 245, 220, 0.8);
  box-shadow: 0 4px 20px rgba(180, 95, 58, 0.1);
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0.8rem 2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
}

.nav-logo .logo-text {
  font-family: 'Dancing Script', '华文楷体', cursive;
  font-size: 1.8rem;
  font-weight: 700;
  color: #B45F3A;
  text-decoration: none;
  transition: color 0.2s;
}

.nav-logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.logo-icon {
  width: 36px;
  height: 36px;
  object-fit: contain;
}

.nav-logo .logo-text:hover {
  color: #9F4F2A;
}

.nav-menu {
  display: flex;
  gap: 2rem;
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav-item {
  margin: 0;
}

.nav-link {
  font-family: 'Quicksand', 'PingFang SC', sans-serif;
  font-size: 1.1rem;
  font-weight: 500;
  color: #5C3E2B;
  text-decoration: none;
  padding: 0.5rem 0;
  position: relative;
  transition: color 0.2s;
}

.nav-link:hover {
  color: #B45F3A;
}

.nav-link.active {
  color: #B45F3A;
  font-weight: 600;
}

.nav-link.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 3px;
  background: #B45F3A;
  border-radius: 3px 3px 0 0;
}

.nav-user {
  margin-left: 1rem;
}

.user-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 30px;
  transition: background-color 0.2s;
}

.user-trigger:hover {
  background-color: rgba(180, 95, 58, 0.1);
}

.user-nickname {
  font-family: 'Quicksand', 'PingFang SC', sans-serif;
  font-size: 1rem;
  font-weight: 500;
  color: #5C3E2B;
}

/* 移动端响应式 */
@media (max-width: 768px) {
  .nav-container {
    flex-direction: column;
    gap: 1rem;
    padding: 1rem;
  }
  .nav-menu {
    flex-wrap: wrap;
    justify-content: center;
    gap: 1rem 1.5rem;
  }
}
</style>
