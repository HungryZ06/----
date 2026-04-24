<script setup>
import { useRoute, useRouter } from 'vue-router'
import { computed } from 'vue'

const route = useRoute()
const router = useRouter()

const navItems = [
  { path: '/', name: '首页', icon: 'HomeFilled' },
  { path: '/records', name: '账单', icon: 'Document' },
  { path: '/add', name: '记一笔', icon: 'Plus', isMain: true },
  { path: '/stats', name: '统计', icon: 'TrendCharts' },
]

const currentPath = computed(() => route.path)

const isActive = (path) => currentPath.value === path

const navigateTo = (path) => {
  router.push(path)
}
</script>

<template>
  <div class="app-container">
    <main class="main-content">
      <router-view />
    </main>

    <nav class="bottom-nav">
      <div
        v-for="item in navItems"
        :key="item.path"
        class="nav-item"
        :class="{ active: isActive(item.path), main: item.isMain }"
        @click="navigateTo(item.path)"
      >
        <el-icon :size="item.isMain ? 28 : 22">
          <component :is="item.icon" />
        </el-icon>
        <span class="nav-label">{{ item.name }}</span>
      </div>
    </nav>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Arial, sans-serif;
  background-color: #f5f7fa;
  height: 100%;
}

.app-container {
  max-width: 480px;
  margin: 0 auto;
  min-height: 100vh;
  background-color: #f5f7fa;
  position: relative;
  padding-bottom: 70px;
}

.main-content {
  padding: 16px;
  min-height: calc(100vh - 70px);
}

.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  max-width: 480px;
  margin: 0 auto;
  height: 60px;
  background: #fff;
  display: flex;
  justify-content: space-around;
  align-items: center;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  z-index: 100;
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  padding: 8px 16px;
  color: #909399;
  transition: all 0.3s ease;
}

.nav-item.active {
  color: #409eff;
}

.nav-item.main {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 50%;
  width: 56px;
  height: 56px;
  margin-top: -20px;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.nav-item.main.active {
  background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
}

.nav-label {
  font-size: 11px;
  font-weight: 500;
}

.nav-item.main .nav-label {
  display: none;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 20px;
}

@media (max-width: 480px) {
  .app-container {
    max-width: 100%;
  }
}
</style>
