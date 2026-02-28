<template>
  <div class="analysis-page">
    <AppHeader />
    <div class="analysis-content">
      <div class="page-title">
        <span class="title-text">饮食分析</span>
      </div>

      <n-spin :show="loading">
        <div class="analysis-grid">
          <!-- AI 分析总结卡片 -->
          <n-card class="analysis-card" :bordered="false">
            <template #header>
              <div class="card-header">
                <n-icon :component="SparklesOutline" size="24" />
                <span class="card-title">AI 饮食分析</span>
              </div>
            </template>
            <div class="analysis-summary">
              <p v-if="summary">{{ summary }}</p>
              <n-empty v-else description="暂无分析数据" />
            </div>
          </n-card>

          <!-- 用餐记录卡片 -->
          <n-card class="analysis-card" :bordered="false">
            <template #header>
              <div class="card-header">
                <n-icon :component="RestaurantOutline" size="24" />
                <span class="card-title">最近用餐记录</span>
              </div>
            </template>
            <div class="records-container">
              <n-data-table
                :columns="columns"
                :data="records"
                :pagination="false"
                :bordered="false"
                :loading="recordsLoading"
                :max-height="400"
                class="records-table"
              />
              <n-empty v-if="!records.length && !recordsLoading" description="暂无用餐记录" style="margin-top: 24px;" />
            </div>
          </n-card>
        </div>
      </n-spin>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import {
  NSpin, NCard, NDataTable, NEmpty, NIcon,
  useMessage as useNaiveMessage
} from 'naive-ui'
import { SparklesOutline, RestaurantOutline } from '@vicons/ionicons5'
import { fetchEatRecords, type EatRecord } from '@/apis/EatRecord/EatRecord'
import { getSummary } from '@/apis/AI/AI'

const message = useNaiveMessage()

// ---------- 数据 ----------
const loading = ref(false)
const recordsLoading = ref(false)
const summary = ref<string>('')
const records = ref<EatRecord[]>([])

// 表格列定义
const columns = [
  {
    title: '菜品名称',
    key: 'dishName',
    width: 200,
    ellipsis: { tooltip: true }
  },
  {
    title: '用餐时间',
    key: 'eatDateTime',
    width: 200,
    render(row: EatRecord) {
      // 格式化时间显示，假设后端返回格式为 ISO 字符串或 YYYY-MM-DD HH:mm:ss
      const date = new Date(row.eatDateTime)
      if (isNaN(date.getTime())) return row.eatDateTime
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).replace(/\//g, '-')
    }
  }
]

// ---------- 获取数据 ----------
const loadAnalysisData = async () => {
  loading.value = true
  try {
    // 并行请求
    const [summaryRes, recordsRes] = await Promise.all([
      getSummary(),
      fetchEatRecords()
    ])
    summary.value = summaryRes.data.receive || ''
    records.value = recordsRes.data.receive || []
  } catch (error) {
    console.error(error)
    message.error('获取饮食分析数据失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadAnalysisData()
})
</script>

<style scoped lang="scss">
.analysis-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: linear-gradient(145deg, #FFE5B4 0%, #FFF6E9 100%);
}

.analysis-content {
  flex: 1;
  padding: 30px 20px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

.page-title {
  margin-bottom: 24px;

  .title-text {
    font-size: 2rem;
    font-weight: 700;
    color: #B45F3A;
    font-family: 'Quicksand', 'PingFang SC', sans-serif;
    position: relative;
    display: inline-block;

    &::after {
      content: '';
      position: absolute;
      bottom: -8px;
      left: 0;
      width: 60px;
      height: 4px;
      background: #B45F3A;
      border-radius: 4px;
    }
  }
}

.analysis-grid {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.analysis-card {
  background: rgba(255, 250, 240, 0.8);
  backdrop-filter: blur(8px);
  border-radius: 32px;
  border: 1px solid rgba(255, 235, 210, 0.8);
  box-shadow: 0 8px 20px rgba(180, 95, 58, 0.1);
  transition: all 0.2s ease;

  &:hover {
    box-shadow: 0 12px 28px rgba(180, 95, 58, 0.15);
  }

  .card-header {
    display: flex;
    align-items: center;
    gap: 12px;

    .card-title {
      font-size: 1.3rem;
      font-weight: 600;
      color: #5C3E2B;
      font-family: 'Quicksand', sans-serif;
    }
  }

  .analysis-summary {
    padding: 8px 0;
    font-size: 1rem;
    line-height: 1.8;
    color: #5C3E2B;
    white-space: pre-wrap;
    word-break: break-word;
    min-height: 100px;
  }

  .records-container {
    padding: 8px 0;
  }
}

// 表格样式
:deep(.records-table) {
  background: transparent;

  .n-data-table__th {
    background: rgba(180, 95, 58, 0.15);
    color: #5C3E2B;
    font-weight: 600;
  }

  .n-data-table__td {
    background: rgba(255, 250, 240, 0.6);
    color: #5C3E2B;
  }

  .n-data-table__tr:hover .n-data-table__td {
    background: rgba(255, 245, 235, 0.9);
  }
}

// 统一图标颜色
:deep(.n-icon) {
  color: #B45F3A;
}

// 滚动条样式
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
