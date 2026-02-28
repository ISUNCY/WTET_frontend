<template>
  <div class="dish-management-page">
    <AppHeader />
    <div class="dish-management-content">
      <!-- 左侧筛选区 -->
      <div class="side-select">
        <div class="filter-title">筛选</div>
        <n-input v-model:value="filter.dishName" placeholder="菜品名称" clearable size="large" round>
          <template #prefix>
            <n-icon :component="SearchOutline" />
          </template>
        </n-input>

        <div class="filter-section">
          <div class="filter-header">
            <span class="filter-label">菜品标签</span>
            <n-button text type="default" @click="openLabelManager">
              管理标签
            </n-button>
          </div>
          <n-checkbox-group v-model:value="filter.labelIds">
            <n-space vertical size="small">
              <n-checkbox v-for="label in allLabels" :key="label.id" :value="label.id" :label="label.labelName" />
            </n-space>
          </n-checkbox-group>
        </div>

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

      <!-- 右侧主内容区（新增导入按钮） -->
      <div class="main-content">
        <div class="content-header">
          <n-space justify="end">
            <n-button type="primary" @click="openAddDialog" round>
              <template #icon>
                <n-icon :component="AddOutline" />
              </template>新增菜品
            </n-button>
            <n-button type="primary" @click="handleImportDefault" :loading="importing" round secondary>
              <template #icon>
                <n-icon :component="DownloadOutline" />
              </template>导入默认菜品
            </n-button>
          </n-space>
        </div>

        <n-spin :show="loading">
          <div class="dish-list">
            <n-grid :cols="3" :x-gap="16" :y-gap="16" responsive="screen">
              <n-gi v-for="dish in dishes" :key="dish.id">
                <n-card class="dish-card" :bordered="false" size="small">
                  <template #header>
                    <div class="card-header">
                      <span class="dish-name">{{ dish.dishName }}</span>
                      <span class="dish-price">¥{{ dish.price ? dish.price : '???' }}</span>
                    </div>
                  </template>
                  <div class="dish-description">{{ dish.description ? "描述：" + dish.description : '暂无描述' }}</div>
                  <div class="dish-tags">
                    <n-tag v-for="tag in dish.labels" :key="tag.id" size="small" :bordered="false" round
                      style="margin-right: 6px; background: #fce8e0; color: #B45F3A;">
                      {{ tag.labelName }}
                    </n-tag>
                  </div>
                  <div class="dish-stats">
                    <span>喜好度 {{ dish.favourite ? dish.favourite : 0 }}</span>
                    <span>用餐次数 {{ dish.eatTimes ? dish.eatTimes : 0 }}</span>
                  </div>
                  <template #footer>
                    <n-space justify="end">
                      <n-button text @click="openEditDialog(dish)">
                        <template #icon>
                          <n-icon :component="CreateOutline" />
                        </template>编辑
                      </n-button>
                      <n-popconfirm @positive-click="handleDelete(dish.id)"
                        style="display: inline-block; vertical-align: middle;">
                        <template #trigger>
                          <n-button text type="error">
                            <n-icon :component="TrashOutline" />删除
                          </n-button>
                        </template>
                        确认删除该菜品吗？
                      </n-popconfirm>
                    </n-space>
                  </template>
                </n-card>
              </n-gi>
            </n-grid>
            <n-empty v-if="!dishes.length && !loading" description="暂无菜品" style="margin-top: 40px;" />
          </div>
        </n-spin>
      </div>
    </div>

    <!-- 菜品编辑/新增弹窗 -->
    <n-modal v-model:show="dishModalVisible" :mask-closable="false" preset="card" style="width: 500px;" title="菜品信息">
      <n-form ref="dishFormRef" :model="dishForm" :rules="dishRules" label-placement="left" label-width="80px">
        <n-form-item label="菜品名" path="dishName">
          <n-input v-model:value="dishForm.dishName" placeholder="请输入菜品名" />
        </n-form-item>
        <n-form-item label="描述" path="description">
          <n-input v-model:value="dishForm.description" placeholder="请输入描述" type="textarea" />
        </n-form-item>
        <n-form-item label="价格" path="price">
          <n-input-number v-model:value="dishForm.price" placeholder="请输入价格" :min="0" style="width: 100%;" />
        </n-form-item>
        <n-form-item label="标签" path="labelsId">
          <n-select v-model:value="dishForm.labelsId" multiple :options="labelOptions" placeholder="请选择标签" clearable />
        </n-form-item>
        <template v-if="editingDishId">
          <n-form-item label="喜好度" path="favourite">
            <n-input-number v-model:value="dishForm.favourite" :min="0" style="width: 100%;" />
          </n-form-item>
          <n-form-item label="食用次数" path="eatTimes">
            <n-input-number v-model:value="dishForm.eatTimes" :min="0" style="width: 100%;" />
          </n-form-item>
        </template>
      </n-form>
      <template #footer>
        <n-space justify="space-between">
          <n-button type="primary" v-if="!editingDishId" @click="handleAIGenerateLabel" :loading="aiGenerating" secondary>
            AI生成标签
          </n-button>
          <n-button type="primary" v-else @click="handleAIGenerateLabel" :loading="aiGenerating" secondary>
            AI添加标签
          </n-button>
          <n-space>
            <n-button @click="dishModalVisible = false">取消</n-button>
            <n-button type="primary" @click="submitDish">保存</n-button>
          </n-space>
        </n-space>
      </template>
    </n-modal>

    <!-- 标签管理弹窗 -->
    <n-modal v-model:show="labelModalVisible" preset="card" style="width: 400px;" title="管理标签">
      <div class="label-manager">
        <n-space style="margin-bottom: 16px; align-items: center; justify-content: center;">
          <n-input v-model:value="newLabelName" placeholder="新标签名" />
          <n-button type="primary" @click="handleAddLabel">添加</n-button>
        </n-space>
        <n-data-table :columns="labelColumns" :data="allLabels" :pagination="false" :bordered="false" size="small" />
      </div>

      <!-- 编辑标签弹窗（嵌套） -->
      <n-modal
        v-model:show="editLabelModalVisible"
        preset="dialog"
        title="编辑标签"
        style="width: 400px;"
        @positive-click="handleEditLabelSave"
        @negative-click="editLabelModalVisible = false"
      >
        <n-input
          v-model:value="editingLabelName"
          placeholder="请输入标签名"
          @keyup.enter="handleEditLabelSave"
        />
      </n-modal>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, h } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import {
  NInput, NInputNumber, NCheckbox, NCheckboxGroup, NSpace,
  NButton, NCard, NGrid, NGi, NTag, NSpin, NEmpty, NModal, NForm, NFormItem,
  NSelect, NPopconfirm, NDataTable, useMessage as useNaiveMessage, NIcon,
  useDialog // 导入 useDialog
} from 'naive-ui'
import {
  SearchOutline,
  AddOutline,
  CreateOutline,
  TrashOutline,
  DownloadOutline
} from '@vicons/ionicons5'
import {
  getLabelList, addLabel, deleteLabelApi, updateLabel as updateLabelApi,
  getDishList, addDish, deleteDish, updateDish, getSingleDish,
  importDefaultData, // 导入默认菜品接口
  type Label, type DishGetSingleResponse, type DishAddPayload, type DishUpdatePayload
} from '@/apis/DishManagement/DishManagement'
// 导入AI接口
import { generateLabel as aiGenerateLabel, updateLabel as aiUpdateLabel } from '@/apis/AI/AI'

const message = useNaiveMessage()
const dialog = useDialog() // 获取对话框实例

// ---------- 标签数据 ----------
const allLabels = ref<Label[]>([])
const loadLabels = async () => {
  try {
    const res = await getLabelList()
    allLabels.value = res.data.receive || []
  } catch (error) {
    console.log(error)
    message.error('获取标签失败')
  }
}

// 标签选项供选择器使用
const labelOptions = computed(() => allLabels.value.map(l => ({ label: l.labelName, value: l.id })))

// ---------- 筛选条件 ----------
const filter = reactive({
  dishName: '',
  labelIds: [] as string[],
  priceLow: null as number | null,
  priceHigh: null as number | null,
})

// 应用筛选（加载菜品）
const loading = ref(false)
const dishes = ref<DishGetSingleResponse[]>([])

const loadDishes = async () => {
  loading.value = true
  try {
    const payload = {
      dishName: filter.dishName || '',
      price_low: filter.priceLow ?? 0,
      price_high: filter.priceHigh ?? 999999,
      labelId: filter.labelIds,
      id: '' // 接口要求但用不上
    }
    const res = await getDishList(payload)
    dishes.value = res.data.receive || []
  } catch (error) {
    console.log(error)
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

// ---------- 菜品增删改 ----------
const dishModalVisible = ref(false)
const editingDishId = ref<string | null>(null)
const dishFormRef = ref()
const dishForm = reactive({
  dishName: '',
  description: '',
  price: null as number | null,
  labelsId: [] as string[],
  favourite: 0,
  eatTimes: 0
})

const dishRules = {
  dishName: [{ required: true, message: '请输入菜品名', trigger: 'blur' }],
}

const openAddDialog = () => {
  editingDishId.value = null
  dishForm.dishName = ''
  dishForm.description = ''
  dishForm.price = null
  dishForm.labelsId = []
  dishForm.favourite = 0
  dishForm.eatTimes = 0
  dishModalVisible.value = true
}

const openEditDialog = (dish: DishGetSingleResponse) => {
  editingDishId.value = dish.id
  dishForm.dishName = dish.dishName
  dishForm.description = dish.description
  dishForm.price = dish.price
  dishForm.labelsId = dish.labels.map(l => l.id)
  dishForm.favourite = dish.favourite
  dishForm.eatTimes = dish.eatTimes
  dishModalVisible.value = true
}

const submitDish = async () => {
  try {
    await dishFormRef.value.validate()
    if (editingDishId.value) {
      // 更新
      const payload: DishUpdatePayload = {
        id: editingDishId.value,
        dishName: dishForm.dishName,
        description: dishForm.description,
        price: dishForm.price!,
        favourite: dishForm.favourite,
        eatTimes: dishForm.eatTimes,
        labelsId: dishForm.labelsId
      }
      await updateDish(payload)
      message.success('更新成功')
    } else {
      // 新增
      const payload: DishAddPayload = {
        dishName: dishForm.dishName,
        description: dishForm.description,
        price: dishForm.price!,
        labelsId: dishForm.labelsId
      }
      await addDish(payload)
      message.success('新增成功')
    }
    dishModalVisible.value = false
    loadDishes() // 刷新列表
    /*eslint-disable*/
  } catch (error: any) {
    console.log(error)
    message.error(error.message || '操作失败')
  }
}

const handleDelete = async (id: string) => {
  try {
    await deleteDish(id)
    message.success('删除成功')
    loadDishes()
  } catch (error: any) {
    message.error(error.message || '删除失败')
  }
}

// ---------- AI生成标签 ----------
const aiGenerating = ref(false)

const handleAIGenerateLabel = async () => {
  if (editingDishId.value) {
    // 编辑模式：调用 aiUpdateLabel(dishId)
    aiGenerating.value = true
    try {
      await aiUpdateLabel(editingDishId.value)
      message.success('AI标签生成成功，正在更新数据...')
      // 重新获取所有标签
      await loadLabels()
      // 重新获取当前菜品信息
      const res = await getSingleDish(editingDishId.value)
      const dish = res.data.receive
      if (dish) {
        dishForm.dishName = dish.dishName
        dishForm.description = dish.description
        dishForm.price = dish.price
        dishForm.labelsId = dish.labels.map(l => l.id)
        dishForm.favourite = dish.favourite
        dishForm.eatTimes = dish.eatTimes
      }
      message.success('菜品信息已更新')
    } catch (error: any) {
      message.error(error.message || 'AI生成失败')
    } finally {
      aiGenerating.value = false
    }
  } else {
    // 新增模式：调用 aiGenerateLabel(payload)
    if (!dishForm.dishName) {
      message.warning('请先输入菜品名')
      return
    }
    aiGenerating.value = true
    try {
      const payload: DishAddPayload = {
        dishName: dishForm.dishName,
        description: dishForm.description,
        price: dishForm.price ?? 0, // 未输入价格时默认0
        labelsId: dishForm.labelsId
      }
      const res = await aiGenerateLabel(payload)
      const newLabels = res.data.receive || [] // Label[]
      // 将新生成的标签ID添加到当前选中中（去重）
      const newIds = newLabels.map(l => l.id).filter(id => !dishForm.labelsId.includes(id))
      dishForm.labelsId = [...dishForm.labelsId, ...newIds]
      // 重新获取所有标签（使下拉列表中出现新标签）
      await loadLabels()
      message.success('AI标签已生成并自动选中')
    } catch (error: any) {
      message.error(error.message || 'AI生成失败')
    } finally {
      aiGenerating.value = false
    }
  }
}

// ---------- 导入默认菜品 ----------
const importing = ref(false)

const handleImportDefault = () => {
  const d = dialog.warning({
    title: '确认导入',
    content: '导入默认菜品将为您添加预设的菜品和标签，是否继续？',
    positiveText: '确认',
    negativeText: '取消',
    onPositiveClick: async () => {
      d.loading = true
      importing.value = true
      try {
        const res = await importDefaultData()
        message.success(res.data.receive || '导入成功')
        await Promise.all([loadDishes(), loadLabels()])
      } catch (error: any) {
        message.error(error.message || '导入失败')
      } finally {
        importing.value = false
        d.loading = false
      }
    },
  })
}

// ---------- 标签管理 ----------
const labelModalVisible = ref(false)
const newLabelName = ref('')

const editLabelModalVisible = ref(false)
const editingLabel = ref<Label | null>(null)
const editingLabelName = ref('')

const labelColumns = [
  { title: '标签名', key: 'labelName' },
  {
    title: '操作',
    key: 'actions',
    render(row: Label) {
      return h(NSpace, null, {
        default: () => [
          h(NButton, {
            text: true,
            onClick: () => editLabel(row)
          }, { default: () => '编辑' }),
          h(NPopconfirm, {
            onPositiveClick: () => deleteLabel(row.id)
          }, {
            trigger: () => h(NButton, { text: true, type: 'error' }, { default: () => '删除' }),
            default: () => '确认删除该标签吗？'
          })
        ]
      })
    }
  }
]

const editLabel = (label: Label) => {
  editingLabel.value = label
  editingLabelName.value = label.labelName
  editLabelModalVisible.value = true
}

const handleEditLabelSave = async () => {
  if (!editingLabel.value) return
  const newName = editingLabelName.value.trim()
  if (!newName) {
    message.warning('标签名不能为空')
    return
  }
  if (newName === editingLabel.value.labelName) {
    editLabelModalVisible.value = false
    return
  }
  try {
    await updateLabelApi({ labelId: editingLabel.value.id, labelName: newName })
    message.success('更新成功')
    await loadLabels()
    editLabelModalVisible.value = false
  } catch (error: any) {
    message.error(error.message || '更新失败')
  }
}

const deleteLabel = async (id: string) => {
  try {
    await deleteLabelApi(id)
    message.success('删除成功')
    loadLabels()
    // 如果当前筛选条件中包含被删标签，移除它
    filter.labelIds = filter.labelIds.filter(lid => lid !== id)
  } catch (error: any) {
    message.error(error.message || '删除失败')
  }
}

const handleAddLabel = async () => {
  if (!newLabelName.value.trim()) {
    message.warning('请输入标签名')
    return
  }
  try {
    await addLabel(newLabelName.value)
    message.success('添加成功')
    newLabelName.value = ''
    loadLabels()
  } catch (error: any) {
    message.error(error.message || '添加失败')
  }
}

const openLabelManager = () => {
  labelModalVisible.value = true
}

// 初始化
onMounted(() => {
  loadLabels()
  loadDishes()
})
</script>

<style scoped lang="scss">
/* 样式完全保持不变 */
.dish-management-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: linear-gradient(145deg, #FFE5B4 0%, #FFF6E9 100%);
}

.dish-management-content {
  flex: 1;
  display: flex;
  padding: 20px;
  overflow: auto;
}

.side-select {
  width: 260px;
  background: rgba(255, 245, 235, 0.6);
  backdrop-filter: blur(8px);
  border-radius: 32px;
  padding: 20px 16px;
  margin-right: 20px;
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
  }

  :deep(.n-input) {
    --n-border-radius: 30px;
  }
}

.main-content {
  overflow: auto;
  flex: 1;
  display: flex;
  flex-direction: column;

  .content-header {
    margin-bottom: 16px;
    display: flex;
    justify-content: flex-end;
  }

  .dish-list {
    flex: 1;
    overflow-y: auto;
    max-height: calc(100vh - 180px);
    padding-right: 4px;
  }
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
    justify-content: space-between;
    align-items: center;
    font-weight: 600;

    .dish-name {
      color: #5C3E2B;
      font-size: 1.1rem;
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

.label-manager {
  padding: 8px 0;
}

:deep(.n-button) {
  &.n-button--primary {
    background: #B45F3A;
    border-color: #B45F3A;

    &:hover {
      background: #C46F4A;
    }
  }
}

:deep(.n-tag) {
  background: #fce8e0;
  color: #B45F3A;
  border: none;
}

.dish-management-page :deep(.n-space)>div {
  display: flex;
  align-items: center;
}

// 统一按钮风格
:deep(.n-button) {
  font-weight: 500;
  letter-spacing: 1px;
  transition: all 0.2s ease;
  padding: 0 20px;
}

.price-inputs {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.filter-section {
  margin-top: 20px;

  .filter-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    text-align: center;

    .filter-label {
      font-weight: 500;
      color: #5C3E2B;
      font-size: 0.95rem;
    }

    .n-button {
      font-size: 0.9rem;
    }
  }

  :deep(.n-space) {
    max-height: 180px;
    overflow-y: auto;
    padding-right: 4px;

    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-thumb {
      background: rgba(180, 95, 58, 0.3);
      border-radius: 3px;
    }
  }
}

/* 滚动条整体 */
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
}

::-webkit-scrollbar-thumb:hover {
  background: #f1a78a;
}
</style>
