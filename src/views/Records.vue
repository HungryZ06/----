<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useLedgerStore } from '../store/ledger'

const store = useLedgerStore()

onMounted(async () => {
  await store.loadCategories()
  await store.loadRecords()
})

const filterType = ref('')
const filterDateRange = ref([])

const filteredRecords = computed(() => {
  let records = [...store.records].sort((a, b) =>
    new Date(b.date) - new Date(a.date)
  )

  if (filterType.value) {
    records = records.filter(r => r.type === filterType.value)
  }

  if (filterDateRange.value && filterDateRange.value.length === 2) {
    const [start, end] = filterDateRange.value
    records = records.filter(r => {
      const recordDate = new Date(r.date)
      return recordDate >= new Date(start) && recordDate <= new Date(end)
    })
  }

  return records
})

const getCategoryName = (categoryId) => {
  const category = store.getCategoryById(categoryId)
  return category?.name || categoryId
}

const formatAmount = (amount, type) => {
  const prefix = type === 'income' ? '+' : '-'
  return `${prefix}¥${amount.toFixed(2)}`
}

const getAmountClass = (type) => {
  return type === 'income' ? 'income' : 'expense'
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除这条${row.type === 'income' ? '收入' : '支出'}记录吗？`,
      '确认删除',
      {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    await store.deleteRecord(row.id)
    ElMessage.success('删除成功')
  } catch (e) {
    if (e !== 'cancel' && e !== 'close') {
      ElMessage.error('删除失败，请重试')
    }
  }
}

const refreshRecords = async () => {
  await store.loadRecords()
  ElMessage.success('刷新成功')
}

const clearFilters = () => {
  filterType.value = ''
  filterDateRange.value = []
}

const hasFilters = computed(() =>
  filterType.value || (filterDateRange.value && filterDateRange.value.length > 0)
)
</script>

<template>
  <div class="records-page">
    <h1 class="page-title">账单明细</h1>

    <el-card class="filter-card" shadow="never">
      <div class="filter-row">
        <el-select
          v-model="filterType"
          placeholder="收支类型"
          clearable
          class="filter-item"
        >
          <el-option label="全部" value="" />
          <el-option label="支出" value="expense" />
          <el-option label="收入" value="income" />
        </el-select>

        <el-date-picker
          v-model="filterDateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          class="filter-item date-range"
        />

        <el-button
          type="primary"
          :icon="Refresh"
          @click="refreshRecords"
          class="refresh-btn"
        >
          刷新
        </el-button>

        <el-button
          v-if="hasFilters"
          type="text"
          @click="clearFilters"
          class="clear-btn"
        >
          清除筛选
        </el-button>
      </div>
    </el-card>

    <el-card class="table-card" shadow="never">
      <el-table
        :data="filteredRecords"
        style="width: 100%"
        v-if="filteredRecords.length > 0"
        :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
      >
        <el-table-column prop="date" label="日期" width="110">
          <template #default="{ row }">
            {{ row.date }}
          </template>
        </el-table-column>

        <el-table-column label="分类" width="100">
          <template #default="{ row }">
            <div class="category-cell">
              <el-icon class="category-icon">
                <component :is="store.getCategoryById(row.category)?.icon || 'More'" />
              </el-icon>
              <span>{{ getCategoryName(row.category) }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="note" label="备注" min-width="120">
          <template #default="{ row }">
            <span class="remark-text">{{ row.note || '-' }}</span>
          </template>
        </el-table-column>

        <el-table-column label="金额" width="120" align="right">
          <template #default="{ row }">
            <span :class="['amount-cell', getAmountClass(row.type)]">
              {{ formatAmount(row.amount, row.type) }}
            </span>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="80" align="center">
          <template #default="{ row }">
            <el-button
              type="danger"
              link
              size="small"
              @click="handleDelete(row)"
            >
              <el-icon><Delete /></el-icon>
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-empty
        v-else
        description="暂无记录"
        :image-size="120"
      />

      <div class="total-bar" v-if="filteredRecords.length > 0">
        <span class="total-count">共 {{ filteredRecords.length }} 条记录</span>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.records-page {
  padding-bottom: 80px;
}

.filter-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.filter-item {
  width: 140px;
}

.filter-item.date-range {
  width: 260px;
}

.clear-btn {
  color: #909399;
}

.table-card {
  border-radius: 12px;
}

.category-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}

.category-icon {
  color: #409eff;
}

.remark-text {
  color: #909399;
  font-size: 13px;
}

.amount-cell {
  font-weight: 600;
  font-size: 15px;
}

.amount-cell.income {
  color: #67c23a;
}

.amount-cell.expense {
  color: #f56c6c;
}

.total-bar {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
  text-align: right;
}

.total-count {
  color: #909399;
  font-size: 13px;
}

:deep(.el-table) {
  font-size: 14px;
}

:deep(.el-table__row) {
  height: 56px;
}

@media (max-width: 480px) {
  .filter-item {
    width: 100%;
  }

  .filter-item.date-range {
    width: 100%;
  }
}
</style>
