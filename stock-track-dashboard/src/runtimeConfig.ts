type RuntimeConfig = {
  API_BASE_URL?: string
}

let config: RuntimeConfig | null = null

export async function loadRuntimeConfig() {
  try {
    const res = await fetch('/config.json')
    config = await res.json()
  } catch (e) {
    console.warn('Failed to load runtime config, falling back to defaults', e)
    config = { API_BASE_URL: '/api' }
  }
}

export function getRuntimeConfig(): RuntimeConfig {
  return config || { API_BASE_URL: '/api' }
}
