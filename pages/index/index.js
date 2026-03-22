const { generateHairstyle, runtimeConfig, supportsCloudGeneration } = require('../../utils/hairstyle-service')

const HAIRSTYLES = [
  {
    id: 'short-bob',
    name: '利落短波波',
    description: '清爽短发，适合通勤和日常风格。',
    preview: 'linear-gradient(135deg, #2f2f2f, #6b7280)',
    hairColor: '#2f2f2f',
    highlight: '#6b7280',
    overlay: 'bob',
    prompt: 'clean short bob haircut, natural texture, realistic salon result'
  },
  {
    id: 'soft-curl',
    name: '温柔锁骨卷',
    description: '两侧卷度更明显，适合柔和气质路线。',
    preview: 'linear-gradient(135deg, #5b3a29, #a16207)',
    hairColor: '#5b3a29',
    highlight: '#a16207',
    overlay: 'curl',
    prompt: 'soft clavicle length curls, gentle volume, realistic portrait editing'
  },
  {
    id: 'long-straight',
    name: '高级黑长直',
    description: '顶部服帖、两侧顺直，适合成熟风格。',
    preview: 'linear-gradient(135deg, #111827, #374151)',
    hairColor: '#111827',
    highlight: '#374151',
    overlay: 'straight',
    prompt: 'long straight black hair, smooth texture, realistic fashion portrait'
  }
]

Page({
  data: {
    hairstyles: HAIRSTYLES,
    selectedStyleId: HAIRSTYLES[0].id,
    selectedStyle: HAIRSTYLES[0],
    sourceImage: '',
    resultImage: '',
    generating: false,
    generationStatus: '',
    remoteReady: false,
    userPrompt: '',
    maxPromptLength: runtimeConfig.generation.maxPromptLength,
    promptLength: 0,
    resultPrompt: '',
    resultSourceLabel: ''
  },

  onLoad() {
    const remoteReady = supportsCloudGeneration()
    this.setData({
      remoteReady,
      generationStatus: remoteReady
        ? `云函数 ${runtimeConfig.cloud.functionName} 已启用，生成时会调用真实 AI 服务。`
        : '尚未配置云环境 ID。请在 utils/runtime-config.js 中填写 envId，并在云函数环境中配置 AI_IMAGE_ENDPOINT / AI_API_KEY。'
    })
  },

  handleChooseImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: ({ tempFiles }) => {
        const file = tempFiles && tempFiles[0]
        if (!file) {
          return
        }

        this.setData({
          sourceImage: file.tempFilePath,
          resultImage: '',
          resultPrompt: '',
          resultSourceLabel: ''
        })
      },
      fail: () => {
        wx.showToast({
          title: '未选择图片',
          icon: 'none'
        })
      }
    })
  },

  handleSelectStyle(event) {
    const { id } = event.currentTarget.dataset
    const selectedStyle = HAIRSTYLES.find((item) => item.id === id)

    if (!selectedStyle) {
      return
    }

    this.setData({
      selectedStyleId: id,
      selectedStyle,
      resultImage: '',
      resultPrompt: '',
      resultSourceLabel: ''
    })
  },

  handlePromptInput(event) {
    this.setData({
      userPrompt: event.detail.value,
      promptLength: event.detail.value.length
    })
  },

  async handleGenerate() {
    if (!this.data.sourceImage) {
      wx.showToast({
        title: '请先上传照片',
        icon: 'none'
      })
      return
    }

    this.setData({ generating: true })

    try {
      const canUseRemote = supportsCloudGeneration()
      let result

      if (canUseRemote) {
        result = await generateHairstyle({
          imagePath: this.data.sourceImage,
          hairstyle: this.data.selectedStyle,
          userPrompt: this.data.userPrompt
        })

        this.setData({
          resultImage: result.tempFilePath,
          resultPrompt: result.prompt,
          resultSourceLabel: `云端 AI（${result.provider}）`,
          generationStatus: '云端生成成功，已返回新的发型照片。',
          remoteReady: true
        })
      } else {
        const tempFilePath = await this.renderPreview(this.data.sourceImage, this.data.selectedStyle)
        const prompt = this.buildPromptText(this.data.selectedStyle, this.data.userPrompt)

        this.setData({
          resultImage: tempFilePath,
          resultPrompt: prompt,
          resultSourceLabel: '本地演示降级模式',
          generationStatus: '由于云端尚未配置，当前返回的是本地演示效果。',
          remoteReady: false
        })
      }

      wx.showToast({
        title: '生成成功',
        icon: 'success'
      })
    } catch (error) {
      console.error('generate failed', error)

      if (runtimeConfig.generation.fallbackToDemo) {
        try {
          const tempFilePath = await this.renderPreview(this.data.sourceImage, this.data.selectedStyle)
          const prompt = this.buildPromptText(this.data.selectedStyle, this.data.userPrompt)
          this.setData({
            resultImage: tempFilePath,
            resultPrompt: prompt,
            resultSourceLabel: '云端失败，已切换为本地演示',
            generationStatus: `云端生成失败：${error.message || '未知错误'}。已自动回退到演示模式。`
          })
          wx.showToast({
            title: '云端失败，已降级',
            icon: 'none'
          })
        } catch (fallbackError) {
          console.error('fallback failed', fallbackError)
          wx.showToast({
            title: '生成失败，请重试',
            icon: 'none'
          })
        }
      } else {
        wx.showToast({
          title: '生成失败，请重试',
          icon: 'none'
        })
      }
    } finally {
      this.setData({ generating: false })
    }
  },

  buildPromptText(hairstyle, userPrompt) {
    return [hairstyle.name, hairstyle.description, userPrompt].filter(Boolean).join('；')
  },

  handlePreviewResult() {
    if (!this.data.resultImage) {
      return
    }

    wx.previewImage({
      urls: [this.data.resultImage],
      current: this.data.resultImage
    })
  },

  handleSaveResult() {
    if (!this.data.resultImage) {
      return
    }

    wx.saveImageToPhotosAlbum({
      filePath: this.data.resultImage,
      success: () => {
        wx.showToast({
          title: '已保存到相册',
          icon: 'success'
        })
      },
      fail: () => {
        wx.showToast({
          title: '保存失败，请检查权限',
          icon: 'none'
        })
      }
    })
  },

  renderPreview(imagePath, hairstyle) {
    return new Promise((resolve, reject) => {
      const query = wx.createSelectorQuery()
      query
        .select('#renderCanvas')
        .fields({ node: true, size: true })
        .exec(async (res) => {
          try {
            const canvasNode = res && res[0]
            if (!canvasNode || !canvasNode.node) {
              reject(new Error('canvas node not found'))
              return
            }

            const { node: canvas } = canvasNode
            const ctx = canvas.getContext('2d')
            const systemInfo = typeof wx.getWindowInfo === 'function' ? wx.getWindowInfo() : wx.getSystemInfoSync()
            const dpr = systemInfo.pixelRatio || 1
            const canvasWidth = 640
            const canvasHeight = 880
            canvas.width = canvasWidth * dpr
            canvas.height = canvasHeight * dpr
            ctx.scale(dpr, dpr)

            const imageInfo = await this.getImageInfo(imagePath)
            const image = canvas.createImage()
            image.onload = () => {
              try {
                this.drawBaseImage(ctx, image, imageInfo, canvasWidth, canvasHeight)
                this.drawHairOverlay(ctx, canvasWidth, canvasHeight, hairstyle)
                this.drawLabel(ctx, canvasWidth, canvasHeight, hairstyle)
                wx.canvasToTempFilePath({
                  canvas,
                  x: 0,
                  y: 0,
                  width: canvasWidth,
                  height: canvasHeight,
                  destWidth: canvasWidth,
                  destHeight: canvasHeight,
                  success: ({ tempFilePath }) => resolve(tempFilePath),
                  fail: reject
                })
              } catch (error) {
                reject(error)
              }
            }
            image.onerror = reject
            image.src = imagePath
          } catch (error) {
            reject(error)
          }
        })
    })
  },

  getImageInfo(src) {
    return new Promise((resolve, reject) => {
      wx.getImageInfo({
        src,
        success: resolve,
        fail: reject
      })
    })
  },

  drawRoundRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2)
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.arcTo(x + width, y, x + width, y + height, r)
    ctx.arcTo(x + width, y + height, x, y + height, r)
    ctx.arcTo(x, y + height, x, y, r)
    ctx.arcTo(x, y, x + width, y, r)
    ctx.closePath()
  },

  drawBaseImage(ctx, image, imageInfo, canvasWidth, canvasHeight) {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    const imageRatio = imageInfo.width / imageInfo.height
    const canvasRatio = canvasWidth / canvasHeight
    let drawWidth = canvasWidth
    let drawHeight = canvasHeight
    let dx = 0
    let dy = 0

    if (imageRatio > canvasRatio) {
      drawHeight = canvasHeight
      drawWidth = drawHeight * imageRatio
      dx = (canvasWidth - drawWidth) / 2
    } else {
      drawWidth = canvasWidth
      drawHeight = drawWidth / imageRatio
      dy = (canvasHeight - drawHeight) / 2
    }

    ctx.drawImage(image, dx, dy, drawWidth, drawHeight)

    const shade = ctx.createLinearGradient(0, canvasHeight * 0.72, 0, canvasHeight)
    shade.addColorStop(0, 'rgba(17, 24, 39, 0)')
    shade.addColorStop(1, 'rgba(17, 24, 39, 0.35)')
    ctx.fillStyle = shade
    ctx.fillRect(0, canvasHeight * 0.72, canvasWidth, canvasHeight * 0.28)
  },

  drawHairOverlay(ctx, width, height, hairstyle) {
    ctx.save()
    ctx.globalAlpha = 0.86
    ctx.fillStyle = hairstyle.hairColor
    ctx.strokeStyle = hairstyle.highlight
    ctx.lineWidth = 8

    if (hairstyle.overlay === 'bob') {
      ctx.beginPath()
      ctx.moveTo(width * 0.2, height * 0.28)
      ctx.quadraticCurveTo(width * 0.5, height * 0.06, width * 0.8, height * 0.28)
      ctx.lineTo(width * 0.76, height * 0.54)
      ctx.quadraticCurveTo(width * 0.5, height * 0.64, width * 0.24, height * 0.54)
      ctx.closePath()
      ctx.fill()

      ctx.beginPath()
      ctx.moveTo(width * 0.28, height * 0.3)
      ctx.quadraticCurveTo(width * 0.5, height * 0.18, width * 0.72, height * 0.3)
      ctx.stroke()
    }

    if (hairstyle.overlay === 'curl') {
      ctx.beginPath()
      ctx.moveTo(width * 0.18, height * 0.28)
      ctx.quadraticCurveTo(width * 0.5, height * 0.05, width * 0.82, height * 0.28)
      ctx.lineTo(width * 0.86, height * 0.64)
      ctx.quadraticCurveTo(width * 0.76, height * 0.7, width * 0.7, height * 0.6)
      ctx.quadraticCurveTo(width * 0.6, height * 0.76, width * 0.52, height * 0.62)
      ctx.quadraticCurveTo(width * 0.42, height * 0.76, width * 0.32, height * 0.6)
      ctx.quadraticCurveTo(width * 0.24, height * 0.7, width * 0.14, height * 0.64)
      ctx.closePath()
      ctx.fill()

      ctx.beginPath()
      ctx.moveTo(width * 0.28, height * 0.3)
      ctx.quadraticCurveTo(width * 0.48, height * 0.16, width * 0.7, height * 0.3)
      ctx.moveTo(width * 0.24, height * 0.48)
      ctx.quadraticCurveTo(width * 0.18, height * 0.62, width * 0.28, height * 0.72)
      ctx.moveTo(width * 0.76, height * 0.48)
      ctx.quadraticCurveTo(width * 0.82, height * 0.62, width * 0.72, height * 0.72)
      ctx.stroke()
    }

    if (hairstyle.overlay === 'straight') {
      ctx.beginPath()
      ctx.moveTo(width * 0.18, height * 0.26)
      ctx.quadraticCurveTo(width * 0.5, height * 0.02, width * 0.82, height * 0.26)
      ctx.lineTo(width * 0.78, height * 0.82)
      ctx.lineTo(width * 0.22, height * 0.82)
      ctx.closePath()
      ctx.fill()

      ctx.beginPath()
      ctx.moveTo(width * 0.3, height * 0.3)
      ctx.quadraticCurveTo(width * 0.5, height * 0.2, width * 0.7, height * 0.3)
      ctx.moveTo(width * 0.32, height * 0.34)
      ctx.lineTo(width * 0.32, height * 0.76)
      ctx.moveTo(width * 0.68, height * 0.34)
      ctx.lineTo(width * 0.68, height * 0.76)
      ctx.stroke()
    }

    ctx.restore()
  },

  drawLabel(ctx, width, height, hairstyle) {
    const gradient = ctx.createLinearGradient(32, height - 144, width - 32, height - 80)
    gradient.addColorStop(0, 'rgba(37, 99, 235, 0.92)')
    gradient.addColorStop(1, 'rgba(124, 58, 237, 0.92)')
    ctx.fillStyle = gradient
    this.drawRoundRect(ctx, 32, height - 144, width - 64, 92, 24)
    ctx.fill()

    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 28px sans-serif'
    ctx.fillText(`AI 发型试戴 · ${hairstyle.name}`, 56, height - 96)
    ctx.font = '22px sans-serif'
    ctx.fillText('当前为本地演示降级结果，可改为云端 AI 高清生成。', 56, height - 64)
  }
})
