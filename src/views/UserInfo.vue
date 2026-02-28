<template>
  <div class="profile-page">
    <AppHeader />
    <div class="profile-content">
      <div class="profile-container">
        <!-- 左侧：个人信息卡片 -->
        <n-card class="profile-card" :bordered="false" size="large">
          <template #header>
            <div class="card-header">
              <span class="header-title">个人资料</span>
            </div>
          </template>

          <n-form
            ref="infoFormRef"
            :model="infoForm"
            :rules="infoRules"
            label-placement="left"
            label-width="80px"
            require-mark-placement="right-hanging"
          >
            <n-form-item label="昵称" path="nickname">
              <n-input
                v-model:value="infoForm.nickname"
                placeholder="请输入昵称"
                :maxlength="20"
              />
            </n-form-item>

            <n-form-item label="身高 (cm)" path="height">
              <n-input-number
                v-model:value="infoForm.height"
                placeholder="请输入身高"
                :min="0"
                :max="300"
                :clearable="true"
                style="width: 100%"
              />
            </n-form-item>

            <n-form-item label="体重 (kg)" path="weight">
              <n-input-number
                v-model:value="infoForm.weight"
                placeholder="请输入体重"
                :min="0"
                :max="300"
                :clearable="true"
                style="width: 100%"
              />
            </n-form-item>

            <n-form-item label="饮食偏好" path="preference">
              <n-input
                v-model:value="infoForm.preference"
                placeholder="请输入饮食偏好"
                type="textarea"
                :rows="3"
              />
            </n-form-item>

            <n-form-item>
              <n-button
                type="primary"
                :loading="infoLoading"
                @click="handleUpdateInfo"
                round
                block
              >
                保存资料
              </n-button>
            </n-form-item>
          </n-form>
        </n-card>

        <!-- 右侧：修改密码卡片 -->
        <n-card class="profile-card" :bordered="false" size="large">
          <template #header>
            <div class="card-header">
              <span class="header-title">修改密码</span>
            </div>
          </template>

          <n-form
            ref="passFormRef"
            :model="passForm"
            :rules="passRules"
            label-placement="left"
            label-width="80px"
            require-mark-placement="right-hanging"
          >
            <n-form-item label="旧密码" path="oldPass">
              <n-input
                v-model:value="passForm.oldPass"
                placeholder="请输入旧密码"
                type="password"
                show-password-on="click"
              />
            </n-form-item>

            <n-form-item label="新密码" path="newPass">
              <n-input
                v-model:value="passForm.newPass"
                placeholder="请输入新密码"
                type="password"
                show-password-on="click"
              />
            </n-form-item>

            <n-form-item label="确认密码" path="confirmPass">
              <n-input
                v-model:value="passForm.confirmPass"
                placeholder="请再次输入新密码"
                type="password"
                show-password-on="click"
              />
            </n-form-item>

            <n-form-item>
              <n-button
                type="primary"
                :loading="passLoading"
                @click="handleUpdatePass"
                round
                block
              >
                修改密码
              </n-button>
            </n-form-item>
          </n-form>
        </n-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import {
  NInput,
  NInputNumber,
  NButton,
  NForm,
  NFormItem,
  NCard,
  useMessage,
  type FormInst,
  type FormRules
} from 'naive-ui'
import { getUserInfo, updateUserInfo, updateUserPass } from '@/apis/User/User'
import type { UserInfoUpdatePayload } from '@/apis/User/User'

const message = useMessage()

// ---------- 个人信息表单 ----------
const infoFormRef = ref<FormInst | null>(null)
const infoLoading = ref(false)

const infoForm = reactive<UserInfoUpdatePayload>({
  nickname: '',
  weight: 0,
  height: 0,
  preference: ''
})

// 修改：身高、体重、饮食偏好非必填，仅保留格式验证
const infoRules: FormRules = {
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { max: 20, message: '昵称不能超过20个字符', trigger: 'blur' }
  ],
  height: [
    { type: 'number', min: 0, max: 300, message: '身高应在0-300cm之间', trigger: 'blur' }
  ],
  weight: [
    { type: 'number', min: 0, max: 300, message: '体重应在0-300kg之间', trigger: 'blur' }
  ],
  preference: [] // 无必填规则
}

// 加载用户信息
const loadUserInfo = async () => {
  try {
    const res = await getUserInfo()
    const data = res.data.receive
    infoForm.nickname = data.nickname || ''
    infoForm.weight = data.weight || 0
    infoForm.height = data.height || 0
    infoForm.preference = data.preference || ''
  } catch (error) {
    console.error(error)
    message.error('获取用户信息失败')
  }
}

// 更新个人信息
const handleUpdateInfo = async () => {
  try {
    await infoFormRef.value?.validate()
    infoLoading.value = true
    await updateUserInfo(infoForm)
    message.success('资料更新成功')
    await loadUserInfo() // 重新加载最新数据
    /*eslint-disable*/
  } catch (error: any) {
    if (error?.type === 'validate') return
    message.error(error.message || '更新失败')
  } finally {
    infoLoading.value = false
  }
}

// ---------- 修改密码表单 ----------
const passFormRef = ref<FormInst | null>(null)
const passLoading = ref(false)

const passForm = reactive({
  oldPass: '',
  newPass: '',
  confirmPass: ''
})

const validateConfirmPass = (_rule: any, value: string) => {
  return value === passForm.newPass
}

const passRules: FormRules = {
  oldPass: [
    { required: true, message: '请输入旧密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度应为6-20位', trigger: 'blur' }
  ],
  newPass: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度应为6-20位', trigger: 'blur' }
  ],
  confirmPass: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: validateConfirmPass,
      message: '两次输入的密码不一致',
      trigger: ['blur', 'password-input']
    }
  ]
}

const handleUpdatePass = async () => {
  try {
    await passFormRef.value?.validate()
    passLoading.value = true
    await updateUserPass({
      oldPass: passForm.oldPass,
      newPass: passForm.newPass
    })
    message.success('密码修改成功，请重新登录')
    // 清空表单
    passForm.oldPass = ''
    passForm.newPass = ''
    passForm.confirmPass = ''
    // 可选：退出登录或跳转到登录页
  } catch (error: any) {
    if (error?.type === 'validate') return
    message.error(error.message || '密码修改失败')
  } finally {
    passLoading.value = false
  }
}

// 初始化
onMounted(() => {
  loadUserInfo()
})
</script>

<style scoped lang="scss">
.profile-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: linear-gradient(145deg, #FFE5B4 0%, #FFF6E9 100%);
}

.profile-content {
  flex: 1;
  padding: 30px 20px;
  overflow-y: auto;
}

.profile-container {
  max-width: 1100px;
  margin: 0 auto;
  display: flex;
  justify-content: center;
  gap: 24px;
  flex-wrap: wrap;
}

.profile-card {
  flex: 0 1 450px; // 固定最小宽度，最大自适应，避免过宽
  background: rgba(255, 245, 235, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-radius: 32px;
  border: 1px solid rgba(255, 245, 220, 0.8);
  box-shadow: 0 8px 20px rgba(180, 95, 58, 0.15);
  margin: 12px 20px;
   display: flex;
  flex-direction: column;

  .card-header {
    display: flex;
    align-items: center;
    padding: 0 4px; // 与内容对齐

    .header-title {
      font-size: 1.3rem;
      font-weight: 600;
      color: #B45F3A;
      font-family: 'Quicksand', sans-serif;
    }
  }

  // 表单内组件样式统一
  :deep(.n-form-item-label) {
    font-weight: 500;
    color: #5C3E2B;
  }
  :deep(.n-card__content) {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  :deep(.n-form) {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  :deep(.n-form-item:last-of-type) {
    margin-top: auto;
  }

  :deep(.n-input) {
    --n-border-radius: 30px;
    background: rgba(255, 250, 240, 0.9);
    border: 2px solid rgba(180, 95, 58, 0.15);
    transition: all 0.2s;

    &:hover {
      border-color: rgba(180, 95, 58, 0.4);
    }

    &:focus-within {
      border-color: #B45F3A;
      box-shadow: 0 0 0 4px rgba(180, 95, 58, 0.1);
    }
  }


  :deep(.n-button--primary) {
    background: #B45F3A;
    border-color: #B45F3A;
    box-shadow: 0 8px 16px rgba(180, 95, 58, 0.25);
    transition: all 0.2s;

    &:hover {
      background: #C46F4A;
      transform: translateY(-2px);
      box-shadow: 0 12px 20px rgba(180, 95, 58, 0.35);
    }

    &:active {
      transform: translateY(0);
      box-shadow: 0 5px 12px rgba(180, 95, 58, 0.3);
    }
  }
}

// 滚动条样式（与全局统一）
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: rgba(255, 245, 235, 0.6);
  border-radius: 10px;
}
::-webkit-scrollbar-thumb {
  background: #f0cdbd;
  border-radius: 10px;
  transition: background 0.2s;
  &:hover {
    background: #f1a78a;
  }
}
</style>
