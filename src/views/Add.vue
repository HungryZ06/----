<script setup>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useLedgerStore } from '../store/ledger'

const router = useRouter()
const store = useLedgerStore()

onMounted(async () => {
  await store.loadCategories()
})

const formRef = ref(null)

const form = reactive({
  amount: null,
  type: 'expense',
  category: '',
  date: new Date().toISOString().split('T')[0],
  remark: '',
})

const rules = {
  amount: [
    { required: true, message: '请输入金额', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '金额必须大于0', trigger: 'blur' },
  ],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }],
  date: [{ required: true, message: '请选择日期', trigger: 'change' }],
}

const expenseCategories = computed(() =>
  store.categories.filter(c => c.type === 'expense')
)

const incomeCategories = computed(() =>
  store.categories.filter(c => c.type === 'income')
)

const availableCategories = computed(() =>
  form.type === 'expense' ? expenseCategories.value : incomeCategories.value
)

const onTypeChange = () => {
  form.category = ''
}

const onSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        await store.addRecord({
          amount: parseFloat(form.amount),
          type: form.type,
          category: form.category,
          date: form.date,
          note: form.remark,
        })
        ElMessage.success('记账成功！')
        router.push('/')
      } catch (e) {
        ElMessage.error('记账失败，请重试')
      }
    }
  })
}

const onReset = () => {
  if (formRef.value) {
    formRef.value.resetFields()
    form.date = new Date().toISOString().split('T')[0]
  }
}
</script>

<template>
  <div class="add-page">
    <h1 class="page-title">记一笔</h1>

    <el-card class="form-card" shadow="never">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        class="record-form"
      >
        <el-form-item label="收支类型" prop="type">
          <el-radio-group v-model="form.type" size="large" @change="onTypeChange">
            <el-radio-button label="expense">
              <el-icon><Remove /></el-icon>
              支出
            </el-radio-button>
            <el-radio-button label="income">
              <el-icon><CirclePlus /></el-icon>
              收入
            </el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="金额" prop="amount">
          <el-input-number
            v-model="form.amount"
            :precision="2"
            :step="1"
            :min="0.01"
            placeholder="请输入金额"
            class="amount-input"
            size="large"
            controls-position="right"
          >
            <template #prefix>¥</template>
          </el-input-number>
        </el-form-item>

        <el-form-item label="分类" prop="category">
          <el-select
            v-model="form.category"
            placeholder="选择分类"
            size="large"
            class="category-select"
          >
            <el-option
              v-for="cat in availableCategories"
              :key="cat.id"
              :label="cat.name"
              :value="cat.id"
            >
              <el-icon style="margin-right: 8px">
                <component :is="cat.icon" />
              </el-icon>
              {{ cat.name }}
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="日期" prop="date">
          <el-date-picker
            v-model="form.date"
            type="date"
            placeholder="选择日期"
            size="large"
            class="date-picker"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            placeholder="添加备注（选填）"
            size="large"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>

        <el-form-item class="form-actions">
          <el-button type="primary" size="large" @click="onSubmit" class="submit-btn">
            <el-icon><Check /></el-icon>
            保存
          </el-button>
          <el-button size="large" @click="onReset" class="reset-btn">
            <el-icon><RefreshRight /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.add-page {
  padding-bottom: 80px;
}

.form-card {
  border-radius: 16px;
}

.record-form :deep(.el-form-item__label) {
  font-weight: 500;
  color: #606266;
}

.amount-input {
  width: 100%;
}

.amount-input :deep(.el-input__inner) {
  font-size: 20px;
  font-weight: 600;
}

.category-select {
  width: 100%;
}

.date-picker {
  width: 100%;
}

.form-actions {
  margin-top: 24px;
  margin-bottom: 0;
}

.form-actions :deep(.el-form-item__content) {
  display: flex;
  gap: 12px;
}

.submit-btn {
  flex: 1;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.submit-btn:hover {
  background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
}

.reset-btn {
  flex: 1;
}

:deep(.el-radio-group) {
  width: 100%;
  display: flex;
}

:deep(.el-radio-button) {
  flex: 1;
}

:deep(.el-radio-button__inner) {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
</style>
