const cloud = require('wx-server-sdk')
const http = require('http')
const https = require('https')
const { URL } = require('url')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

function getRequiredEnv(name) {
  const value = process.env[name]

  if (!value) {
    throw new Error(`missing environment variable: ${name}`)
  }

  return value
}

function requestBuffer(targetUrl, options = {}, body = '') {
  const url = new URL(targetUrl)
  const transport = url.protocol === 'https:' ? https : http

  return new Promise((resolve, reject) => {
    const req = transport.request(
      {
        hostname: url.hostname,
        port: url.port || (url.protocol === 'https:' ? 443 : 80),
        path: `${url.pathname}${url.search}`,
        method: options.method || 'GET',
        headers: options.headers || {}
      },
      (res) => {
        const chunks = []
        res.on('data', (chunk) => chunks.push(chunk))
        res.on('end', () => {
          const buffer = Buffer.concat(chunks)
          if (res.statusCode >= 400) {
            reject(new Error(`request failed with status ${res.statusCode}: ${buffer.toString('utf8')}`))
            return
          }
          resolve({
            buffer,
            headers: res.headers,
            statusCode: res.statusCode
          })
        })
      }
    )

    req.on('error', reject)

    if (body) {
      req.write(body)
    }

    req.end()
  })
}

function buildPrompt(hairstyle, userPrompt) {
  const basePrompt = [
    'Keep facial identity consistent and preserve realistic skin texture.',
    'Edit only the hairstyle in the portrait photo.',
    `Target hairstyle: ${hairstyle.name}.`,
    `Hairstyle description: ${hairstyle.description}.`,
    `Style guidance: ${hairstyle.prompt || hairstyle.description}.`
  ]

  if (userPrompt) {
    basePrompt.push(`Additional user requirements: ${userPrompt}.`)
  }

  basePrompt.push('Return one realistic hairstyle try-on image.')

  return basePrompt.join(' ')
}

async function normalizeResultImage(responseJson) {
  if (responseJson.imageBase64) {
    return responseJson.imageBase64
  }

  if (!responseJson.imageUrl) {
    throw new Error('AI response missing imageBase64 or imageUrl')
  }

  const downloaded = await requestBuffer(responseJson.imageUrl)
  return downloaded.buffer.toString('base64')
}

exports.main = async (event) => {
  try {
    const endpoint = getRequiredEnv('AI_IMAGE_ENDPOINT')
    const apiKey = getRequiredEnv('AI_API_KEY')
    const providerName = process.env.AI_PROVIDER || 'custom-image-api'
    const model = process.env.AI_MODEL || 'hairstyle-edit-v1'

    if (!event.imageBase64) {
      throw new Error('imageBase64 is required')
    }

    if (!event.hairstyle || !event.hairstyle.name) {
      throw new Error('hairstyle is required')
    }

    const prompt = buildPrompt(event.hairstyle, event.userPrompt)
    const payload = JSON.stringify({
      model,
      prompt,
      imageBase64: event.imageBase64,
      hairstyle: event.hairstyle,
      userPrompt: event.userPrompt || ''
    })

    const response = await requestBuffer(
      endpoint,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
          Authorization: `Bearer ${apiKey}`
        }
      },
      payload
    )

    const responseJson = JSON.parse(response.buffer.toString('utf8'))
    const imageBase64 = await normalizeResultImage(responseJson)

    return {
      success: true,
      imageBase64,
      prompt,
      provider: providerName,
      resultId: responseJson.resultId || ''
    }
  } catch (error) {
    return {
      success: false,
      message: error.message
    }
  }
}
