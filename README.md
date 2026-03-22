# AI 发型试戴微信小程序

这是一个可继续演进到真实 AI 生图能力的微信小程序项目。当前版本已经不是单纯的前端演示页，而是包含了**小程序前端 + 云函数调用入口 + 本地降级预览**的完整链路：

1. 拍摄或上传本人照片。
2. 选择预设发型，并填写附加要求。
3. 优先调用云函数，转发到真实 AI 图像服务生成新发型照片。
4. 若云端尚未配置，则自动回退到本地 Canvas 演示模式，保证联调不中断。

## 项目结构

```text
.
├── app.js
├── app.json
├── app.wxss
├── cloudfunctions
│   └── generateHairstyle
│       ├── index.js
│       └── package.json
├── pages
│   └── index
│       ├── index.js
│       ├── index.json
│       ├── index.wxml
│       └── index.wxss
├── utils
│   ├── hairstyle-service.js
│   └── runtime-config.js
├── project.config.json
└── sitemap.json
```

## 真实 AI 生成链路说明

### 前端职责

- 通过 `wx.chooseMedia` 选择用户照片。
- 用户选择目标发型，并可填写补充要求。
- 使用 `wx.cloud.callFunction` 调用云函数 `generateHairstyle`。
- 拿到云端返回的 `imageBase64` 后写入本地临时文件，展示、预览、保存。
- 当云环境未配置或生成失败时，自动回退到本地 Canvas 预览，避免页面不可用。

### 云函数职责

`cloudfunctions/generateHairstyle/index.js` 提供统一的后端入口，它会：

1. 读取小程序传入的人像图片 Base64。
2. 根据选择的发型和用户补充要求拼接 prompt。
3. 调用你配置的外部 AI 图像接口。
4. 把生成结果转成 `imageBase64` 返回给小程序。

## 如何启用真实 AI 生图

### 第一步：配置小程序云环境

修改 `utils/runtime-config.js`：

- 将 `cloud.envId` 改成你自己的微信云开发环境 ID。
- 默认云函数名为 `generateHairstyle`，如有需要可自行调整。 

### 第二步：部署云函数

将 `cloudfunctions/generateHairstyle` 上传并部署到你的微信云开发环境。

### 第三步：在云函数环境变量中配置 AI 服务

在云函数环境变量中至少配置以下字段：

- `AI_IMAGE_ENDPOINT`：你的图像编辑 / 发型生成接口地址。
- `AI_API_KEY`：访问该接口所需的密钥。
- `AI_PROVIDER`：可选，返回结果里显示的服务商名称。
- `AI_MODEL`：可选，记录当前调用的模型名。

> 约定：外部 AI 接口至少需要返回 `imageBase64` 或 `imageUrl` 其中之一。

## 当前实现说明

- **前端真实接入能力**：已经实现图片转 Base64、云函数调用、结果落地本地临时文件的完整链路。
- **降级策略**：云端未配置 / 云端失败时，自动走本地 Canvas 演示生成，方便继续调试 UI。
- **可扩展 prompt**：用户可以补充“自然发色”“空气刘海”“职场风格”等定制要求。
- **结果使用**：生成图支持预览和保存到系统相册。

## 发布上线 Checklist

如果你准备把这个项目真正提交审核并上线，建议先逐项核对下面这份清单：

- [docs/release-checklist.md](docs/release-checklist.md)

## 后续推荐升级

如果你要把这套方案真正用于生产，还建议继续补这些能力：

- 上传原图到对象存储，避免云函数 payload 过大。
- 为生成任务增加队列与轮询状态页。
- 增加敏感内容审核和失败重试。
- 增加历史记录、分享海报、会员额度控制。
