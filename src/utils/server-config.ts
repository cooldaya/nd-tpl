import { projectConfig } from '~/project-config'

/**
 * 后端地址的运行时配置
 * - 存 localStorage（同步读取，可参与首屏判断）
 * - 未配置时回退到 project-config 里的默认地址
 */
const SERVER_KEY = `${projectConfig.name}-server-url`
const HISTORY_KEY = `${projectConfig.name}-server-history`
const MAX_HISTORY = 8

/** 补全协议、去掉末尾斜杠；空值返回 '' */
function normalizeBase(raw: string): string {
  let url = (raw || '').trim()
  if (!url) return ''
  if (!/^https?:\/\//i.test(url)) url = `http://${url}`
  return url.replace(/\/+$/, '')
}

function readHistory(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
    return Array.isArray(list) ? list.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

/** 历史地址 = 用户保存过的 + 项目默认地址（默认地址始终在列表里） */
function getServerHistory(): string[] {
  const list = readHistory()
  const defaultUrl = normalizeBase(projectConfig.backEndUrl)
  if (defaultUrl && !list.includes(defaultUrl)) list.push(defaultUrl)
  return list
}

/** 当前生效的后端地址 */
function getServerBase(): string {
  return normalizeBase(localStorage.getItem(SERVER_KEY) || '') || normalizeBase(projectConfig.backEndUrl)
}

/** 用户是否自定义过地址 */
function hasCustomServer(): boolean {
  return !!normalizeBase(localStorage.getItem(SERVER_KEY) || '')
}

/** 保存地址并把历史置顶，返回规范化后的地址 */
function setServerBase(raw: string): string {
  const url = normalizeBase(raw)
  if (!url) throw new Error('服务器地址不能为空')

  localStorage.setItem(SERVER_KEY, url)

  const list = getServerHistory().filter((item) => item !== url)
  list.unshift(url)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, MAX_HISTORY)))

  return url
}

/** 清除自定义地址，回退到默认值 */
function resetServerBase(): void {
  localStorage.removeItem(SERVER_KEY)
}

export {
  getServerBase,
  setServerBase,
  resetServerBase,
  hasCustomServer,
  getServerHistory,
  normalizeBase,
}
