const runtimeConfig = require('./runtime-config')

function supportsCloudGeneration() {
  return Boolean(
    runtimeConfig.cloud.enabled &&
      runtimeConfig.cloud.envId &&
      runtimeConfig.cloud.envId !== 'your-cloud-env-id' &&
      typeof wx !== 'undefined' &&
      wx.cloud &&
      typeof wx.cloud.callFunction === 'function'
  )
}

function readFileAsBase64(filePath) {
  return new Promise((resolve, reject) => {
    wx.getFileSystemManager().readFile({
      filePath,
      encoding: 'base64',
      success: ({ data }) => resolve(data),
      fail: reject
    })
  })
}

function writeBase64ToTempFile(base64Data) {
  return new Promise((resolve, reject) => {
    const pureBase64 = base64Data.replace(/^data:image\/[a-zA-Z+]+;base64,/, '')
    const filePath = `${wx.env.USER_DATA_PATH}/hairstyle-result-${Date.now()}.png`

    wx.getFileSystemManager().writeFile({
      filePath,
      data: pureBase64,
      encoding: 'base64',
      success: () => resolve(filePath),
      fail: reject
    })
  })
}

async function generateHairstyle({ imagePath, hairstyle, userPrompt }) {
  const imageBase64 = await readFileAsBase64(imagePath)
  const response = await wx.cloud.callFunction({
    name: runtimeConfig.cloud.functionName,
    data: {
      imageBase64,
      hairstyle: {
        id: hairstyle.id,
        name: hairstyle.name,
        description: hairstyle.description,
        prompt: hairstyle.prompt || ''
      },
      userPrompt
    }
  })

  const result = response && response.result

  if (!result || !result.success || !result.imageBase64) {
    throw new Error((result && result.message) || 'cloud generation failed')
  }

  const tempFilePath = await writeBase64ToTempFile(result.imageBase64)

  return {
    tempFilePath,
    prompt: result.prompt || '',
    provider: result.provider || 'cloud-function',
    resultId: result.resultId || ''
  }
}

module.exports = {
  generateHairstyle,
  supportsCloudGeneration,
  runtimeConfig
}
