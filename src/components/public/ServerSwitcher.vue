<script setup lang="ts">
import { computed, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { securityDataManager } from '@/utils/security-data-manager'
import { getServerBase, getServerHistory, normalizeBase, setServerBase } from '@/utils/server-config'

/**
 * 当前后端地址徽标 + 切换弹窗
 * 颜色跟随 currentColor，可放在深色/浅色头部
 */
const state = reactive({
  current: getServerBase(),
  visible: false,
  input: '',
  history: getServerHistory(),
  saving: false,
})

/** 徽标只显示 host，完整地址放 tooltip */
const displayHost = computed(() => {
  try {
    return new URL(state.current).host || state.current
  } catch {
    return state.current
  }
})

function openDialog() {
  state.input = state.current
  state.history = getServerHistory()
  state.visible = true
}

async function save() {
  const url = normalizeBase(state.input)
  if (!url) {
    ElMessage.warning('请输入服务器地址')
    return
  }
  if (url === state.current) {
    state.visible = false
    return
  }
  state.saving = true
  try {
    setServerBase(url)
    // 不同服务器的 token 不通用，先清掉登录态；重载可同时清掉已注入的动态路由
    await securityDataManager.clear()
    window.location.reload()
  } finally {
    state.saving = false
  }
}
</script>

<template>
  <div class="inline-flex">
    <el-tooltip :content="`当前后端：${state.current}（点击切换）`" placement="bottom">
      <button type="button" class="server-switcher" @click="openDialog">
        <span class="server-switcher__dot"></span>
        <span class="server-switcher__host">{{ displayHost }}</span>
      </button>
    </el-tooltip>

    <el-dialog v-model="state.visible" title="服务器地址" width="460px">
      <el-input
        v-model="state.input"
        placeholder="http://ip:port/netcore"
        clearable
        @keyup.enter="save"
      />
      <div class="mt-4 mb-2 text-xs text-gray-400">历史与推荐地址（点击填入）</div>
      <div class="server-list">
        <div
          v-for="url in state.history"
          :key="url"
          class="server-item"
          :class="{ active: url === state.input }"
          @click="state.input = url"
        >
          {{ url }}
        </div>
      </div>
      <template #footer>
        <el-button @click="state.visible = false">取消</el-button>
        <el-button type="primary" :loading="state.saving" @click="save">保存并重载</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.server-switcher {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 10px;
  border: 1px solid currentColor;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font-size: 12px;
  line-height: 1;
  opacity: 0.75;
  cursor: pointer;
  transition: opacity 0.2s;

  &:hover {
    opacity: 1;
  }

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #52c41a;
    flex-shrink: 0;
  }

  &__host {
    max-width: 180px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.server-list {
  max-height: 180px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.server-item {
  padding: 8px 10px;
  font-size: 12px;
  color: #333;
  line-height: 1.4;
  word-break: break-all;
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover,
  &.active {
    color: #1e4c40;
    border-color: #428673;
    background: #eef6f3;
  }
}
</style>
