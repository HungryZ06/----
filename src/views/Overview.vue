<script setup>
import { computed, onMounted } from 'vue'
import { useLedgerStore } from '../store/ledger'

const store = useLedgerStore()

onMounted(async () => {
  await store.loadCategories()
  await store.loadRecords()
})

const summary = computed(() => store.getSummary)
const monthlySummary = computed(() => store.getMonthlySummary)
const recentRecords = computed(() => store.getRecentRecords)

const getCategoryName = (categoryId) => {
  const category = store.getCategoryById(categoryId)
  return category?.name || categoryId
}

const formatAmount = (amount, type) => {
  const prefix = type === 'income' ? '+' : '-'
  return `${prefix}¥${amount.toFixed(2)}`
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return `${date.getMonth() + 1}月${date.getDate()}日`
}
</script>

<template>
  <div class="overview-page">
    <h1 class="page-title">我的记账本</h1>

    <div class="summary-cards">
      <div class="summary-card balance">
        <div class="card-icon">
          <el-icon><Wallet /></el-icon>
        </div>
        <div class="card-info">
          <span class="card-label">总资产</span>
          <span class="card-value" :class="{ negative: summary.balance < 0 }">
            ¥{{ summary.balance.toFixed(2) }}
          </span>
        </div>
      </div>

      <div class="summary-row">
        <div class="summary-card income">
          <div class="card-icon">
            <el-icon><TrendCharts /></el-icon>
          </div>
          <div class="card-info">
            <span class="card-label">本月收入</span>
            <span class="card-value">¥{{ monthlySummary.income.toFixed(2) }}</span>
          </div>
        </div>

        <div class="summary-card expense">
          <div class="card-icon">
            <el-icon><ShoppingBag /></el-icon>
          </div>
          <div class="card-info">
            <span class="card-label">本月支出</span>
            <span class="card-value">¥{{ monthlySummary.expense.toFixed(2) }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="recent-section">
      <div class="section-header">
        <h2 class="section-title">最近记录</h2>
        <router-link to="/records" class="view-all">查看全部</router-link>
      </div>

      <div v-if="recentRecords.length === 0" class="empty-state">
        <el-empty description="暂无记录，快去记一笔吧~" />
      </div>

      <div v-else class="recent-list">
        <div
          v-for="record in recentRecords"
          :key="record.id"
          class="record-item"
        >
          <div class="record-left">
            <div class="record-category">{{ getCategoryName(record.category) }}</div>
            <div class="record-date">{{ formatDate(record.date) }}</div>
            <div v-if="record.note" class="record-remark">{{ record.note }}</div>
          </div>
          <div
            class="record-amount"
            :class="record.type"
          >
            {{ formatAmount(record.amount, record.type) }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overview-page {
  padding-bottom: 80px;
}

.summary-cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.summary-card {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.summary-card.balance {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}

.summary-card.balance .card-label {
  color: rgba(255, 255, 255, 0.8);
}

.summary-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.summary-row .summary-card {
  padding: 16px;
}

.card-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.summary-row .card-icon {
  width: 40px;
  height: 40px;
  font-size: 20px;
}

.summary-card.income .card-icon {
  background: rgba(103, 194, 58, 0.1);
  color: #67c23a;
}

.summary-card.expense .card-icon {
  background: rgba(245, 108, 108, 0.1);
  color: #f56c6c;
}

.card-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.card-label {
  font-size: 13px;
  color: #909399;
}

.card-value {
  font-size: 24px;
  font-weight: 600;
  color: #fff;
}

.summary-row .card-value {
  font-size: 18px;
  color: #303133;
}

.summary-row .income .card-value {
  color: #67c23a;
}

.summary-row .expense .card-value {
  color: #f56c6c;
}

.card-value.negative {
  color: #f56c6c !important;
}

.recent-section {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.view-all {
  font-size: 14px;
  color: #409eff;
  text-decoration: none;
}

.recent-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.record-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f2f5;
}

.record-item:last-child {
  border-bottom: none;
}

.record-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.record-category {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
}

.record-date {
  font-size: 12px;
  color: #909399;
}

.record-remark {
  font-size: 12px;
  color: #c0c4cc;
}

.record-amount {
  font-size: 16px;
  font-weight: 600;
}

.record-amount.income {
  color: #67c23a;
}

.record-amount.expense {
  color: #f56c6c;
}

.empty-state {
  padding: 40px 0;
}
</style>
