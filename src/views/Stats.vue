<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import { useLedgerStore } from '../store/ledger'

const store = useLedgerStore()

const pieChartRef = ref(null)
const barChartRef = ref(null)

const summary = computed(() => store.getSummary)
const expenseByCategory = computed(() => store.getExpenseByCategory)
const monthlyData = computed(() => store.getMonthlyData)

let pieChart = null
let barChart = null

const initPieChart = () => {
  if (!pieChartRef.value) return

  if (pieChart) {
    pieChart.dispose()
  }

  pieChart = echarts.init(pieChartRef.value)

  const data = expenseByCategory.value
  const hasData = data.length > 0

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: ¥{c} ({d}%)',
    },
    legend: {
      bottom: '0',
      left: 'center',
      itemWidth: 12,
      itemHeight: 12,
      textStyle: {
        fontSize: 12,
      },
    },
    series: [
      {
        name: '支出分类',
        type: 'pie',
        radius: ['40%', '65%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: false,
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold',
          },
        },
        labelLine: {
          show: false,
        },
        data: hasData
          ? data.map((item, index) => ({
              ...item,
              itemStyle: {
                color: getColorByIndex(index),
              },
            }))
          : [{ name: '暂无数据', value: 1, itemStyle: { color: '#e0e0e0' } }],
      },
    ],
  }

  pieChart.setOption(option)
}

const initBarChart = () => {
  if (!barChartRef.value) return

  if (barChart) {
    barChart.dispose()
  }

  barChart = echarts.init(barChartRef.value)

  const data = monthlyData.value
  const months = data.map(d => d.month.slice(5) + '月')

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
      formatter: function(params) {
        let result = params[0].axisValue + '<br/>'
        params.forEach(param => {
          result += `${param.marker} ${param.seriesName}: ¥${param.value.toFixed(2)}<br/>`
        })
        return result
      },
    },
    legend: {
      data: ['收入', '支出'],
      top: '0',
      textStyle: {
        fontSize: 12,
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: months,
      axisLine: {
        lineStyle: {
          color: '#e0e0e0',
        },
      },
      axisLabel: {
        color: '#666',
        fontSize: 11,
      },
    },
    yAxis: {
      type: 'value',
      axisLine: {
        show: false,
      },
      axisTick: {
        show: false,
      },
      axisLabel: {
        color: '#666',
        fontSize: 11,
        formatter: (value) => {
          if (value >= 1000) {
            return (value / 1000) + 'k'
          }
          return value
        },
      },
      splitLine: {
        lineStyle: {
          color: '#f0f0f0',
        },
      },
    },
    series: [
      {
        name: '收入',
        type: 'bar',
        data: data.map(d => d.income),
        itemStyle: {
          color: '#67c23a',
          borderRadius: [4, 4, 0, 0],
        },
        barWidth: '30%',
      },
      {
        name: '支出',
        type: 'bar',
        data: data.map(d => d.expense),
        itemStyle: {
          color: '#f56c6c',
          borderRadius: [4, 4, 0, 0],
        },
        barWidth: '30%',
      },
    ],
  }

  barChart.setOption(option)
}

const getColorByIndex = (index) => {
  const colors = [
    '#5470c6',
    '#91cc75',
    '#fac858',
    '#ee6666',
    '#73c0de',
    '#3ba272',
    '#fc8452',
    '#9a60b4',
    '#ea7ccc',
  ]
  return colors[index % colors.length]
}

onMounted(async () => {
  await store.loadCategories()
  await store.loadRecords()

  nextTick(() => {
    initPieChart()
    initBarChart()
  })

  window.addEventListener('resize', () => {
    pieChart?.resize()
    barChart?.resize()
  })
})

watch([expenseByCategory, monthlyData], () => {
  nextTick(() => {
    initPieChart()
    initBarChart()
  })
}, { deep: true })
</script>

<template>
  <div class="stats-page">
    <h1 class="page-title">统计分析</h1>

    <div class="summary-mini">
      <div class="mini-item">
        <span class="mini-label">总收入</span>
        <span class="mini-value income">¥{{ summary.income.toFixed(2) }}</span>
      </div>
      <div class="mini-divider"></div>
      <div class="mini-item">
        <span class="mini-label">总支出</span>
        <span class="mini-value expense">¥{{ summary.expense.toFixed(2) }}</span>
      </div>
      <div class="mini-divider"></div>
      <div class="mini-item">
        <span class="mini-label">结余</span>
        <span
          class="mini-value"
          :class="{ income: summary.balance >= 0, expense: summary.balance < 0 }"
        >
          ¥{{ Math.abs(summary.balance).toFixed(2) }}
        </span>
      </div>
    </div>

    <el-card class="chart-card" shadow="never">
      <template #header>
        <div class="chart-header">
          <el-icon><PieChart /></el-icon>
          <span>支出分类占比</span>
        </div>
      </template>
      <div ref="pieChartRef" class="chart-container pie-chart"></div>
    </el-card>

    <el-card class="chart-card" shadow="never">
      <template #header>
        <div class="chart-header">
          <el-icon><Histogram /></el-icon>
          <span>月度收支趋势</span>
        </div>
      </template>
      <div ref="barChartRef" class="chart-container bar-chart"></div>
    </el-card>
  </div>
</template>

<style scoped>
.stats-page {
  padding-bottom: 80px;
}

.summary-mini {
  display: flex;
  justify-content: space-around;
  align-items: center;
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.mini-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.mini-label {
  font-size: 12px;
  color: #909399;
}

.mini-value {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.mini-value.income {
  color: #67c23a;
}

.mini-value.expense {
  color: #f56c6c;
}

.mini-divider {
  width: 1px;
  height: 32px;
  background: #ebeef5;
}

.chart-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.chart-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #303133;
}

.chart-container {
  width: 100%;
}

.pie-chart {
  height: 280px;
}

.bar-chart {
  height: 240px;
}

:deep(.el-card__header) {
  padding: 14px 20px;
  border-bottom: 1px solid #f0f2f5;
}

:deep(.el-card__body) {
  padding: 16px;
}
</style>
