import { createRouter, createWebHistory } from 'vue-router'
import Overview from '../views/Overview.vue'
import Records from '../views/Records.vue'
import Stats from '../views/Stats.vue'
import Add from '../views/Add.vue'

const routes = [
  {
    path: '/',
    name: 'Overview',
    component: Overview,
    meta: { title: '概览', icon: 'HomeFilled' },
  },
  {
    path: '/records',
    name: 'Records',
    component: Records,
    meta: { title: '账单', icon: 'Document' },
  },
  {
    path: '/stats',
    name: 'Stats',
    component: Stats,
    meta: { title: '统计', icon: 'TrendCharts' },
  },
  {
    path: '/add',
    name: 'Add',
    component: Add,
    meta: { title: '记一笔', icon: 'Plus' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
