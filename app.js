const runtimeConfig = require('./utils/runtime-config')

App({
  onLaunch() {
    this.initCloud()
  },

  initCloud() {
    const { cloud } = runtimeConfig

    if (!cloud.enabled) {
      return
    }

    if (!wx.cloud) {
      console.warn('wx.cloud is not available in current base library')
      return
    }

    if (!cloud.envId || cloud.envId === 'your-cloud-env-id') {
      console.warn('cloud env is not configured, remote generation is disabled')
      return
    }

    wx.cloud.init({
      env: cloud.envId,
      traceUser: true
    })
  },

  globalData: {
    appName: 'AI 发型试戴',
    runtimeConfig
  }
})
