import { defineStore } from 'pinia'
import * as api from '../api'

export const useLedgerStore = defineStore('ledger', {
  state: () => ({
    records: [],
    categories: [],
    loading: false,
  }),

  getters: {
    getSummary: (state) => {
      const income = state.records
        .filter(r => r.type === 'income')
        .reduce((sum, r) => sum + r.amount, 0)

      const expense = state.records
        .filter(r => r.type === 'expense')
        .reduce((sum, r) => sum + r.amount, 0)

      return {
        income,
        expense,
        balance: income - expense,
      }
    },

    getMonthlySummary: (state) => {
      const now = new Date()
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

      const income = state.records
        .filter(r => r.type === 'income')
        .filter(r => {
          const date = new Date(r.date)
          return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}` === currentMonth
        })
        .reduce((sum, r) => sum + r.amount, 0)

      const expense = state.records
        .filter(r => r.type === 'expense')
        .filter(r => {
          const date = new Date(r.date)
          return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}` === currentMonth
        })
        .reduce((sum, r) => sum + r.amount, 0)

      return {
        income,
        expense,
        balance: income - expense,
      }
    },

    getExpenseByCategory: (state) => {
      const result = {}
      state.records
        .filter(r => r.type === 'expense')
        .forEach(r => {
          result[r.category] = (result[r.category] || 0) + r.amount
        })
      return Object.entries(result).map(([name, value]) => ({ name, value }))
    },

    getMonthlyData: (state) => {
      const months = {}
      const today = new Date()

      for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1)
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        months[key] = { month: key, income: 0, expense: 0 }
      }

      state.records.forEach(r => {
        const date = new Date(r.date)
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        if (months[key]) {
          months[key][r.type] += r.amount
        }
      })

      return Object.values(months)
    },

    getRecentRecords: (state) => {
      return [...state.records]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5)
    },

    getCategoryById: (state) => (id) => {
      return state.categories.find(c => c.id === id)
    },
  },

  actions: {
    async loadRecords() {
      this.loading = true
      try {
        this.records = await api.getRecords()
      } catch (e) {
        console.error('Failed to load records:', e)
      } finally {
        this.loading = false
      }
    },

    async loadCategories() {
      try {
        this.categories = await api.getCategories()
      } catch (e) {
        console.error('Failed to load categories:', e)
      }
    },

    async addRecord(record) {
      const newRecord = await api.createRecord(record)
      this.records.push(newRecord)
      return newRecord
    },

    async deleteRecord(id) {
      await api.deleteRecord(id)
      const index = this.records.findIndex(r => r.id === id)
      if (index > -1) {
        this.records.splice(index, 1)
      }
    },

    async updateRecord(id, updates) {
      const updated = await api.updateRecord(id, updates)
      const index = this.records.findIndex(r => r.id === id)
      if (index > -1) {
        this.records[index] = { ...this.records[index], ...updated }
      }
      return this.records[index]
    },
  },
})