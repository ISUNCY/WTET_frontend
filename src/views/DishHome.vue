<template>
  <div class="home-page">
    <AppHeader />
    <div class="home-content">
      <div class="home-container">
        <!-- 左侧筛选区（包含AI标签推荐） -->
        <div class="side-select">
          <div class="filter-title">筛选</div>
          <n-input v-model:value="filter.dishName" placeholder="菜品名称" clearable size="large" round>
            <template #prefix>
              <n-icon :component="SearchOutline" />
            </template>
          </n-input>

          <!-- 常规标签筛选（添加滚动） -->
          <div class="filter-section">
            <div class="filter-label">菜品标签</div>
            <div class="tags-scroll-container">
              <n-checkbox-group v-model:value="filter.labelIds">
                <n-space vertical size="small">
                  <n-checkbox
                    v-for="label in allLabels"
                    :key="label.id"
                    :value="label.id"
                    :label="label.labelName"
                  />
                </n-space>
              </n-checkbox-group>
            </div>
          </div>

          <!-- AI推荐标签区域 -->
          <div class="filter-section" v-if="aiTags.length">
            <div class="filter-header">
              <span class="filter-label">AI推荐标签</span>
              <n-button text size="small" @click="loadAITags" :loading="aiTagsLoading">刷新</n-button>
            </div>
            <div class="ai-tags-container">
              <n-tooltip
                v-for="tag in aiTags"
                :key="tag.id"
                :trigger="'hover'"
                placement="top"
              >
                <template #trigger>
                  <n-tag
                    :bordered="false"
                    round
                    size="small"
                    :class="['ai-tag', { active: filter.labelIds.includes(tag.id) }]"
                    @click="toggleAITag(tag.id)"
                  >
                    {{ getTagName(tag.id) }}
                  </n-tag>
                </template>
                <span>{{ tag.reason }}</span>
              </n-tooltip>
            </div>
          </div>

          <!-- 价格区间 -->
          <div class="filter-section">
            <div class="filter-label">价格区间</div>
            <div class="price-inputs">
              <n-input-number v-model:value="filter.priceLow" placeholder="最低价" :min="0" clearable />
              <n-input-number v-model:value="filter.priceHigh" placeholder="最高价" :min="0" clearable />
            </div>
          </div>

          <n-space justify="space-between" style="margin-top: 16px;">
            <n-button type="primary" @click="applyFilter" round>筛选</n-button>
            <n-button @click="resetFilter" round>重置</n-button>
          </n-space>
        </div>

        <!-- 右侧主内容区（按钮固定） -->
        <div class="main-content">
          <div class="content-header">
            <span class="header-title">菜品列表</span>
          </div>

          <n-spin :show="loading">
            <div class="card-list-container">
              <n-checkbox-group v-model:value="selectedRowKeys">
                <n-grid :cols="3" :x-gap="16" :y-gap="16" responsive="screen">
                  <n-gi v-for="dish in dishes" :key="dish.id">
                    <n-card class="dish-card" :bordered="false" size="small">
                      <template #header>
                        <div class="card-header">
                          <n-checkbox :value="dish.id" class="dish-checkbox" />
                          <span class="dish-name">{{ dish.dishName }}</span>
                          <span class="dish-price">¥{{ dish.price ?? '???' }}</span>
                        </div>
                      </template>
                      <div class="dish-description">
                        {{ dish.description ? "描述：" + dish.description : '暂无描述' }}
                      </div>
                      <div class="dish-tags">
                        <n-tag
                          v-for="tag in dish.labels"
                          :key="tag.id"
                          size="small"
                          :bordered="false"
                          round
                          style="margin-right: 6px; background: #fce8e0; color: #B45F3A;"
                        >
                          {{ tag.labelName }}
                        </n-tag>
                      </div>
                      <div class="dish-stats">
                        <span>喜好度 {{ dish.favourite ?? 0 }}</span>
                        <span>用餐次数 {{ dish.eatTimes ?? 0 }}</span>
                      </div>
                    </n-card>
                  </n-gi>
                </n-grid>
              </n-checkbox-group>

              <n-empty v-if="!dishes.length && !loading" description="暂无菜品" style="margin-top: 40px;" />
            </div>
          </n-spin>

          <!-- 底部固定按钮 -->
          <div class="action-buttons">
            <n-space justify="center" size="large">
              <n-button
                type="primary"
                size="large"
                round
                :loading="drawLoading"
                @click="handleRandomDraw"
              >
                <template #icon>
                  <n-icon :component="ShuffleOutline" />
                </template>
                一键抽取
              </n-button>
              <n-button
                size="large"
                round
                @click="handleConfirmSelection"
              >
                确认选择
              </n-button>
              <n-button
                type="primary"
                size="large"
                round
                :loading="aiDishLoading"
                @click="handleAIDishRecommend"
              >
                <template #icon>
                  <n-icon :component="SparklesOutline" />
                </template>
                AI推荐
              </n-button>
            </n-space>
          </div>
        </div>
      </div>

      <!-- 抽取结果弹窗（保留） -->
      <n-modal
        v-model:show="drawResultVisible"
        preset="card"
        style="width: 450px;"
        :title="drawRolling ? '抽取中...' : '抽取结果'"
        :mask-closable="false"
      >
        <div v-if="drawRolling" class="draw-rolling">
          <div class="rolling-icon">
            <n-icon :component="ShuffleOutline" size="48" />
          </div>
          <div class="rolling-text">
            <span class="rolling-dish">{{ rollingDishName }}</span>
          </div>
          <div class="rolling-tip">正在为您随机抽取...</div>
        </div>

        <div v-else-if="drawResultDish" class="draw-result">
          <div class="result-dish-name">{{ drawResultDish.dishName }}</div>
          <div class="result-dish-price">¥{{ drawResultDish.price }}</div>
          <div class="result-dish-desc">{{ drawResultDish.description || '暂无描述' }}</div>
          <div class="result-dish-tags">
            <n-tag
              v-for="tag in drawResultDish.labels"
              :key="tag.id"
              size="small"
              round
              style="margin-right: 8px; background: #fce8e0; color: #B45F3A;"
            >
              {{ tag.labelName }}
            </n-tag>
          </div>
        </div>

        <template #footer>
          <n-space justify="center">
            <template v-if="!drawRolling">
              <n-button @click="handleDrawCancel">取消选择</n-button>
              <n-button type="primary" @click="handleDrawConfirm">确认选择</n-button>
            </template>
          </n-space>
        </template>
      </n-modal>

      <!-- AI菜品推荐结果弹窗 -->
      <n-modal
        v-model:show="aiDishModalVisible"
        preset="card"
        style="width: 450px;"
        title="AI推荐菜品"
        :mask-closable="false"
      >
        <div v-if="aiRecommendedDish" class="draw-result">
          <div class="result-dish-name">{{ aiRecommendedDish.dishName }}</div>
          <div class="result-dish-price">¥{{ aiRecommendedDish.price }}</div>
          <div class="result-dish-desc">{{ aiRecommendedDish.description || '暂无描述' }}</div>
          <div class="result-dish-reason">
            <n-alert type="default" :bordered="false" style="background: #fce8e0; color: #5C3E2B;">
              {{ aiRecommendedDish.reason }}
            </n-alert>
          </div>
          <div class="result-dish-tags">
            <n-tag
              v-for="tag in aiRecommendedDish.labels"
              :key="tag.id"
              size="small"
              round
              style="margin-right: 8px; background: #fce8e0; color: #B45F3A;"
            >
              {{ tag.labelName }}
            </n-tag>
          </div>
        </div>

        <template #footer>
          <n-space justify="center">
            <n-button @click="aiDishModalVisible = false">取消</n-button>
            <n-button type="primary" @click="handleAIDishConfirm">采纳并选择</n-button>
          </n-space>
        </template>
      </n-modal>
    </div>
  </div>
</template>

<script setup lang="ts">
// 脚本部分保持不变，与您提供的代码一致
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import {
  NInput, NInputNumber, NCheckbox, NCheckboxGroup, NSpace,
  NButton, NSpin, NModal, NTag, NIcon, NGrid, NGi, NCard, NEmpty,
  NAlert, NTooltip,
  useMessage as useNaiveMessage
} from 'naive-ui'
import { SearchOutline, ShuffleOutline, SparklesOutline } from '@vicons/ionicons5'
import {
  getLabelList,
  getDishList,
  type Label,
  type DishGetSingleResponse,
  type DishGetListPayload
} from '@/apis/DishManagement/DishManagement'
import {
  randomDishApi,
  selectDishApi,
  cancelSelectApi
} from '@/apis/DishDraw/DishDraw'
import {
  getTagsAPI,
  getDishAPI,
  type AITag,
} from '@/apis/AI/AI'

const message = useNaiveMessage()

// ---------- 标签数据 ----------
const allLabels = ref<Label[]>([])
const loadLabels = async () => {
  try {
    const res = await getLabelList()
    allLabels.value = res.data.receive || []
  } catch (error) {
    console.error(error)
    message.error('获取标签失败')
  }
}

// ---------- AI推荐标签 ----------
const aiTags = ref<AITag[]>([])
const aiTagsLoading = ref(false)

const loadAITags = async () => {
  aiTagsLoading.value = true
  try {
    const res = await getTagsAPI()
    aiTags.value = res.data.receive || []
  } catch (error) {
    console.error(error)
    message.error('获取AI标签推荐失败')
  } finally {
    aiTagsLoading.value = false
  }
}

// 根据标签id获取标签名称（用于显示）
const getTagName = (id: string) => {
  const found = allLabels.value.find(l => l.id === id)
  return found ? found.labelName : id
}

// 切换AI标签的选择状态
const toggleAITag = (tagId: string) => {
  const index = filter.labelIds.indexOf(tagId)
  if (index === -1) {
    filter.labelIds.push(tagId)
  } else {
    filter.labelIds.splice(index, 1)
  }
  // 可立即应用筛选（可选）
  applyFilter()
}

// ---------- 筛选条件 ----------
const filter = reactive({
  dishName: '',
  labelIds: [] as string[],
  priceLow: null as number | null,
  priceHigh: null as number | null,
})

// 加载菜品列表
const loading = ref(false)
const dishes = ref<DishGetSingleResponse[]>([])

const loadDishes = async () => {
  loading.value = true
  try {
    const payload: DishGetListPayload = {
      dishName: filter.dishName || '',
      price_low: filter.priceLow ?? 0,
      price_high: filter.priceHigh ?? 999999,
      labelId: filter.labelIds,
      id: ''
    }
    const res = await getDishList(payload)
    dishes.value = res.data.receive || []
  } catch (error) {
    console.error(error)
    message.error('获取菜品列表失败')
  } finally {
    loading.value = false
  }
}

const applyFilter = () => {
  loadDishes()
}

const resetFilter = () => {
  filter.dishName = ''
  filter.labelIds = []
  filter.priceLow = null
  filter.priceHigh = null
  loadDishes()
}

// ---------- 多选 ----------
const selectedRowKeys = ref<Array<string | number>>([])

// ---------- 一键抽取（带滚动动画） ----------
const drawLoading = ref(false)
const drawResultVisible = ref(false)
const drawResultDish = ref<DishGetSingleResponse | null>(null)

const drawRolling = ref(false)
const rollingDishName = ref('')
let rollingInterval: number | null = null

const MIN_ROLLING_TIME = 1500

const stopRolling = () => {
  if (rollingInterval) {
    clearInterval(rollingInterval)
    rollingInterval = null
  }
  drawRolling.value = false
}

const startRolling = () => {
  if (!dishes.value.length) {
    rollingDishName.value = '暂无菜品'
    return
  }
  drawRolling.value = true
  rollingInterval = setInterval(() => {
    const randomIndex = Math.floor(Math.random() * dishes.value.length)
    rollingDishName.value = dishes.value[randomIndex]?.dishName ?? ''
  }, 80)
}

const handleRandomDraw = async () => {
  if (!dishes.value.length) {
    message.warning('当前没有符合条件的菜品，请调整筛选条件')
    return
  }

  drawResultDish.value = null
  drawResultVisible.value = true
  startRolling()
  const startTime = Date.now()

  drawLoading.value = true
  try {
    const payload: DishGetListPayload = {
      dishName: filter.dishName || '',
      price_low: filter.priceLow ?? 0,
      price_high: filter.priceHigh ?? 999999,
      labelId: filter.labelIds,
      id: ''
    }
    const res = await randomDishApi(payload)

    const elapsed = Date.now() - startTime
    const remaining = MIN_ROLLING_TIME - elapsed
    if (remaining > 0) {
      await new Promise(resolve => setTimeout(resolve, remaining))
    }

    stopRolling()
    drawResultDish.value = res.data.receive
    /* eslint-disable */
  } catch (error: any) {
    stopRolling()
    message.error(error.message || '抽取失败')
    drawResultVisible.value = false
  } finally {
    drawLoading.value = false
  }
}

const handleDrawConfirm = async () => {
  if (!drawResultDish.value) return
  try {
    await selectDishApi([String(drawResultDish.value.id)])
    message.success('选择成功，已记录')
    drawResultVisible.value = false
    loadDishes()
  } catch (error: any) {
    message.error(error.message || '操作失败')
  }
}

const handleDrawCancel = async () => {
  if (!drawResultDish.value) return
  try {
    await cancelSelectApi(String(drawResultDish.value.id))
    message.info('已取消选择')
    drawResultVisible.value = false
    loadDishes()
  } catch (error: any) {
    message.error(error.message || '操作失败')
  }
}

// ---------- 手动确认选择 ----------
const handleConfirmSelection = async () => {
  if (!selectedRowKeys.value.length) {
    message.warning('请先选择菜品')
    return
  }
  try {
    await selectDishApi(selectedRowKeys.value.map(String))
    message.success('选择成功，已记录')
    selectedRowKeys.value = []
    loadDishes()
  } catch (error: any) {
    message.error(error.message || '操作失败')
  }
}

// ---------- AI菜品推荐 ----------
const aiDishLoading = ref(false)
const aiDishModalVisible = ref(false)
const aiRecommendedDish = ref<(DishGetSingleResponse & { reason: string }) | null>(null)

const handleAIDishRecommend = async () => {
  if (!dishes.value.length) {
    message.warning('当前没有符合条件的菜品，请调整筛选条件')
    return
  }

  aiDishLoading.value = true
  try {
    const payload: DishGetListPayload = {
      dishName: filter.dishName || '',
      price_low: filter.priceLow ?? 0,
      price_high: filter.priceHigh ?? 999999,
      labelId: filter.labelIds,
      id: ''
    }
    const res = await getDishAPI(payload)
    const aiDish = res.data.receive // AIDish 类型，包含 id 和 reason

    // 从当前菜品列表中查找完整信息（因为接口只返回id和reason）
    const fullDish = dishes.value.find(d => d.id === aiDish.id)
    if (!fullDish) {
      message.error('推荐的菜品不在当前列表中，请刷新后重试')
      return
    }

    aiRecommendedDish.value = {
      ...fullDish,
      reason: aiDish.reason
    }
    aiDishModalVisible.value = true
  } catch (error: any) {
    message.error(error.message || 'AI推荐失败')
  } finally {
    aiDishLoading.value = false
  }
}

const handleAIDishConfirm = async () => {
  if (!aiRecommendedDish.value) return
  try {
    // 将该菜品加入多选（selectedRowKeys）
    const id = String(aiRecommendedDish.value.id)
    if (!selectedRowKeys.value.includes(id)) {
      selectedRowKeys.value.push(id)
    }
    // 可选：直接调用确认选择API，或留给用户手动点击“确认选择”按钮
    // 这里采用加入多选但不自动确认，由用户决定
    message.success('已将该菜品加入多选')
    aiDishModalVisible.value = false
  } catch (error: any) {
    message.error(error.message || '操作失败')
  }
}

// 组件卸载时清除定时器
onUnmounted(() => {
  stopRolling()
})

// 初始化
onMounted(() => {
  loadLabels()
  loadDishes()
  loadAITags()
})
</script>

<style scoped lang="scss">
.home-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: linear-gradient(145deg, #FFE5B4 0%, #FFF6E9 100%);
}

.home-content {
  flex: 1;
  padding: 20px;
  overflow: hidden;
}

.home-container {
  display: flex;
  height: 100%;
  gap: 20px;
}

// 左侧筛选区
.side-select {
  width: 260px;
  background: rgba(255, 245, 235, 0.6);
  backdrop-filter: blur(8px);
  border-radius: 32px;
  padding: 20px 16px;
  border: 1px solid rgba(255, 245, 220, 0.8);
  box-shadow: 0 8px 20px rgba(180, 95, 58, 0.1);
  overflow-y: auto;

  .filter-title {
    font-size: 1.3rem;
    font-weight: 600;
    color: #B45F3A;
    margin-bottom: 16px;
    font-family: 'Quicksand', sans-serif;
  }

  .filter-section {
    margin-top: 20px;

    .filter-label {
      font-weight: 500;
      color: #5C3E2B;
      margin-bottom: 8px;
      font-size: 0.95rem;
    }

    .filter-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    // 常规标签滚动容器（与菜品管理页面一致）
    .tags-scroll-container {
      max-height: 180px;
      overflow-y: auto;
      padding-right: 4px;

      // 自定义滚动条
      &::-webkit-scrollbar {
        width: 6px;
      }
      &::-webkit-scrollbar-thumb {
        background: rgba(180, 95, 58, 0.3);
        border-radius: 3px;
      }
    }
  }

  :deep(.n-input) {
    --n-border-radius: 30px;
  }

  // AI标签容器
  .ai-tags-container {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 4px;

    .ai-tag {
      cursor: pointer;
      background: #fce8e0;
      color: #B45F3A;
      border: 1px solid transparent;
      transition: all 0.2s;

      &:hover {
        background: #ffd8c4;
        transform: translateY(-2px);
        box-shadow: 0 4px 8px rgba(180, 95, 58, 0.2);
      }

      &.active {
        background: #B45F3A;
        color: white;
        border-color: #B45F3A;
      }
    }
  }
}

.price-inputs {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

// 右侧主内容区
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: rgba(255, 245, 235, 0.4);
  backdrop-filter: blur(4px);
  border-radius: 32px;
  padding: 20px;
  border: 1px solid rgba(255, 245, 220, 0.6);
  overflow: auto;
  position: relative; // 为 sticky 按钮提供参考

  .content-header {
    margin-bottom: 16px;
    display: flex;
    align-items: center;

    .header-title {
      font-size: 1.2rem;
      font-weight: 600;
      color: #B45F3A;
      font-family: 'Quicksand', sans-serif;
    }
  }

  .card-list-container {
    flex: 1;
    overflow-y: auto;
    padding-right: 4px;
    padding-bottom: 90px; // 为底部按钮预留空间
  }

  .dish-card {
    background: rgba(255, 250, 240, 0.8);
    backdrop-filter: blur(4px);
    border-radius: 24px;
    border: 1px solid rgba(255, 235, 210, 0.8);
    transition: all 0.2s ease;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 28px rgba(180, 95, 58, 0.2);
    }

    .card-header {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;

      .dish-checkbox {
        margin-right: 4px;
      }

      .dish-name {
        color: #5C3E2B;
        font-size: 1.1rem;
        flex: 1;
      }

      .dish-price {
        color: #B45F3A;
        font-size: 1.2rem;
      }
    }

    .dish-description {
      color: #7F5A48;
      font-size: 0.9rem;
      margin: 8px 0;
      line-height: 1.4;
      min-height: 40px;
    }

    .dish-tags {
      margin: 8px 0;
      min-height: 28px;
    }

    .dish-stats {
      display: flex;
      gap: 16px;
      color: #9F6E5A;
      font-size: 0.9rem;
      margin: 8px 0;
    }
  }

  // 底部固定按钮
  .action-buttons {
    position: sticky;
    bottom: -21px;
    left: 0;
    right: 0;
    background: rgba(255, 245, 235, 0.85);
    backdrop-filter: blur(8px);
    padding: 16px 20px;
    border-top: 1px solid rgba(180, 95, 58, 0.2);
    border-radius: 0 0 32px 32px;
    margin: 0 -20px -20px;
    z-index: 10;
    box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.05);
  }
}

// 抽取结果弹窗样式
.draw-result {
  text-align: center;
  padding: 16px;

  .result-dish-name {
    font-size: 2rem;
    font-weight: 700;
    color: #B45F3A;
    margin-bottom: 8px;
    font-family: 'Dancing Script', cursive;
  }

  .result-dish-price {
    font-size: 1.5rem;
    color: #9F4F2A;
    margin-bottom: 12px;
  }

  .result-dish-desc {
    color: #7F5A48;
    margin-bottom: 16px;
    padding: 0 16px;
  }

  .result-dish-tags {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 8px;
  }

  .result-dish-reason {
    margin: 16px 0;
    text-align: left;
  }
}

.draw-rolling {
  text-align: center;
  padding: 32px 16px;

  .rolling-icon {
    margin-bottom: 24px;
    animation: rotate 1.5s linear infinite;
    color: #B45F3A;
  }

  .rolling-text {
    min-height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;

    .rolling-dish {
      font-size: 1.8rem;
      font-weight: 600;
      color: #B45F3A;
      background: linear-gradient(135deg, #fce8e0 0%, #ffd8c4 100%);
      padding: 8px 24px;
      border-radius: 48px;
      display: inline-block;
      animation: pulse 0.8s ease-in-out infinite;
      box-shadow: 0 8px 20px rgba(180, 95, 58, 0.3);
    }
  }

  .rolling-tip {
    margin-top: 20px;
    color: #9F6E5A;
    font-size: 1rem;
    letter-spacing: 2px;
  }
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}

// 统一按钮风格
:deep(.n-button--primary) {
  background: #B45F3A;
  border-color: #B45F3A;
  &:hover {
    background: #C46F4A;
  }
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
