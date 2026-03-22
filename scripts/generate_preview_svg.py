from pathlib import Path

svg = '''<svg width="900" height="1880" viewBox="0 0 900 1880" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="450" y1="0" x2="450" y2="1880" gradientUnits="userSpaceOnUse">
      <stop stop-color="#E2E8F0"/>
      <stop offset="1" stop-color="#F8FAFC"/>
    </linearGradient>
    <linearGradient id="hero" x1="180" y1="84" x2="700" y2="360" gradientUnits="userSpaceOnUse">
      <stop stop-color="#111827"/>
      <stop offset="1" stop-color="#2563EB"/>
    </linearGradient>
    <linearGradient id="primary" x1="0" y1="0" x2="250" y2="60" gradientUnits="userSpaceOnUse">
      <stop stop-color="#2563EB"/>
      <stop offset="1" stop-color="#7C3AED"/>
    </linearGradient>
    <linearGradient id="photoBg" x1="430" y1="420" x2="430" y2="770" gradientUnits="userSpaceOnUse">
      <stop stop-color="#DBEAFE"/>
      <stop offset="1" stop-color="#EFF6FF"/>
    </linearGradient>
    <linearGradient id="hairDark" x1="430" y1="430" x2="430" y2="680" gradientUnits="userSpaceOnUse">
      <stop stop-color="#1F2937"/>
      <stop offset="1" stop-color="#374151"/>
    </linearGradient>
    <linearGradient id="hairCurl" x1="430" y1="1350" x2="430" y2="1600" gradientUnits="userSpaceOnUse">
      <stop stop-color="#5B3A29"/>
      <stop offset="1" stop-color="#A16207"/>
    </linearGradient>
    <linearGradient id="curlSwatch" x1="0" y1="0" x2="180" y2="120" gradientUnits="userSpaceOnUse">
      <stop stop-color="#5B3A29"/>
      <stop offset="1" stop-color="#A16207"/>
    </linearGradient>
    <linearGradient id="bobSwatch" x1="0" y1="0" x2="180" y2="120" gradientUnits="userSpaceOnUse">
      <stop stop-color="#2F2F2F"/>
      <stop offset="1" stop-color="#6B7280"/>
    </linearGradient>
    <linearGradient id="longSwatch" x1="0" y1="0" x2="180" y2="120" gradientUnits="userSpaceOnUse">
      <stop stop-color="#111827"/>
      <stop offset="1" stop-color="#374151"/>
    </linearGradient>
  </defs>
  <rect width="900" height="1880" fill="url(#bg)"/>
  <rect x="130" y="60" width="640" height="1740" rx="44" fill="#0F172A"/>
  <rect x="148" y="78" width="604" height="1704" rx="34" fill="#F3F4F6"/>

  <text x="184" y="120" fill="#E5E7EB" font-size="16" font-family="Arial">9:41</text>
  <text x="418" y="120" fill="#E5E7EB" font-size="16" font-family="Arial">AI 发型试戴</text>
  <text x="680" y="120" fill="#E5E7EB" font-size="16" font-family="Arial">100%</text>

  <rect x="176" y="144" width="548" height="250" rx="28" fill="url(#hero)"/>
  <text x="204" y="182" fill="#FFFFFF" fill-opacity="0.85" font-size="16" font-family="Arial">微信小程序 AI 试发</text>
  <text x="204" y="224" fill="#FFFFFF" font-size="34" font-weight="700" font-family="Arial">上传照片后，直接调用云端 AI 生成新发型</text>
  <text x="204" y="266" fill="#FFFFFF" fill-opacity="0.93" font-size="18" font-family="Arial">当前版本已经具备真实接入能力：前端上传人像，云函数统一转发给 AI 图像服务；</text>
  <text x="204" y="294" fill="#FFFFFF" fill-opacity="0.93" font-size="18" font-family="Arial">如果你还没配置云环境，会自动降级到本地演示。</text>
  <rect x="204" y="324" width="220" height="48" rx="24" fill="url(#primary)"/>
  <text x="248" y="354" fill="#FFFFFF" font-size="18" font-weight="700" font-family="Arial">拍摄 / 上传照片</text>

  <rect x="176" y="416" width="548" height="92" rx="20" fill="#FFF7ED" stroke="#FB923C"/>
  <text x="204" y="450" fill="#111827" font-size="20" font-weight="700" font-family="Arial">云端未配置，当前会自动切换到本地演示</text>
  <text x="204" y="478" fill="#4B5563" font-size="14" font-family="Arial">请在 runtime-config.js 中填写 envId，并在云函数环境中配置 AI_IMAGE_ENDPOINT / AI_API_KEY。</text>

  <rect x="176" y="528" width="548" height="386" rx="28" fill="#FFFFFF"/>
  <text x="204" y="570" fill="#111827" font-size="28" font-weight="700" font-family="Arial">1. 上传本人照片</text>
  <text x="204" y="600" fill="#6B7280" font-size="18" font-family="Arial">建议使用正脸、无遮挡、光线均匀的头像照片</text>
  <rect x="204" y="622" width="492" height="226" rx="22" fill="url(#photoBg)" stroke="#DBEAFE"/>
  <circle cx="430" cy="676" r="52" fill="#F3C9A4"/>
  <rect x="390" y="716" width="80" height="76" rx="36" fill="#F3C9A4"/>
  <path d="M342 661C358 589 394 563 430 561C466 563 502 589 518 661L502 781C476 817 384 817 358 781L342 661Z" fill="url(#hairDark)" fill-opacity="0.95"/>
  <rect x="338" y="782" width="184" height="78" rx="36" fill="#2563EB"/>
  <rect x="204" y="864" width="492" height="38" rx="19" fill="#EEF2FF"/>
  <text x="408" y="888" fill="#3730A3" font-size="18" font-weight="700" font-family="Arial">重新选择</text>

  <rect x="176" y="934" width="548" height="360" rx="28" fill="#FFFFFF"/>
  <text x="204" y="976" fill="#111827" font-size="28" font-weight="700" font-family="Arial">2. 选择发型</text>
  <text x="204" y="1006" fill="#6B7280" font-size="18" font-family="Arial">选择一个目标发型，再补充你的风格要求</text>
  <rect x="204" y="1032" width="148" height="148" rx="22" fill="#F8FAFC" stroke="#E5E7EB"/>
  <rect x="218" y="1046" width="120" height="72" rx="16" fill="url(#bobSwatch)"/>
  <text x="218" y="1142" fill="#111827" font-size="18" font-weight="700" font-family="Arial">利落短波波</text>
  <text x="218" y="1168" fill="#6B7280" font-size="12" font-family="Arial">清爽短发，适合通勤和日常风格。</text>
  <rect x="376" y="1032" width="148" height="148" rx="22" fill="#EFF6FF" stroke="#2563EB"/>
  <rect x="390" y="1046" width="120" height="72" rx="16" fill="url(#curlSwatch)"/>
  <text x="390" y="1142" fill="#111827" font-size="18" font-weight="700" font-family="Arial">温柔锁骨卷</text>
  <text x="390" y="1168" fill="#6B7280" font-size="12" font-family="Arial">两侧卷度更明显，适合柔和气质路线。</text>
  <rect x="548" y="1032" width="148" height="148" rx="22" fill="#F8FAFC" stroke="#E5E7EB"/>
  <rect x="562" y="1046" width="120" height="72" rx="16" fill="url(#longSwatch)"/>
  <text x="562" y="1142" fill="#111827" font-size="18" font-weight="700" font-family="Arial">高级黑长直</text>
  <text x="562" y="1168" fill="#6B7280" font-size="12" font-family="Arial">顶部服帖、两侧顺直。</text>
  <rect x="204" y="1200" width="492" height="72" rx="18" fill="#F8FAFC" stroke="#DBEAFE"/>
  <text x="224" y="1228" fill="#111827" font-size="16" font-weight="700" font-family="Arial">附加需求</text>
  <text x="224" y="1254" fill="#6B7280" font-size="14" font-family="Arial">例如：保留自然发色、增加空气刘海、适合职场风格</text>

  <rect x="176" y="1314" width="548" height="426" rx="28" fill="#FFFFFF"/>
  <text x="204" y="1356" fill="#111827" font-size="28" font-weight="700" font-family="Arial">3. 生成新发型照片</text>
  <text x="204" y="1386" fill="#6B7280" font-size="18" font-family="Arial">优先走云函数 + AI 服务，未配置时自动回退为本地演示</text>
  <rect x="204" y="1408" width="492" height="48" rx="24" fill="url(#primary)"/>
  <text x="384" y="1438" fill="#FFFFFF" font-size="18" font-weight="700" font-family="Arial">先体验演示版效果</text>
  <rect x="204" y="1474" width="492" height="180" rx="22" fill="url(#photoBg)" stroke="#DBEAFE"/>
  <circle cx="430" cy="1520" r="44" fill="#F3C9A4"/>
  <rect x="396" y="1554" width="68" height="64" rx="30" fill="#F3C9A4"/>
  <path d="M344 1506C362 1436 398 1408 430 1406C464 1408 500 1436 518 1506L530 1618C514 1648 480 1638 468 1610C454 1652 410 1652 396 1610C384 1638 348 1648 332 1618L344 1506Z" fill="url(#hairCurl)" fill-opacity="0.95"/>
  <rect x="354" y="1602" width="152" height="62" rx="30" fill="#2563EB"/>
  <rect x="224" y="1608" width="452" height="32" rx="14" fill="url(#primary)" fill-opacity="0.95"/>
  <text x="246" y="1629" fill="#FFFFFF" font-size="16" font-weight="700" font-family="Arial">AI 发型试戴 · 温柔锁骨卷</text>
  <rect x="204" y="1670" width="492" height="50" rx="16" fill="#F8FAFC"/>
  <text x="224" y="1692" fill="#475569" font-size="14" font-family="Arial">当前发型：温柔锁骨卷 · 生成方式：本地演示降级模式</text>
  <text x="224" y="1710" fill="#475569" font-size="14" font-family="Arial">提示词：温柔锁骨卷；两侧卷度更明显，适合柔和气质路线。</text>
</svg>
'''

out = Path('artifacts/mini-program-preview.svg')
out.write_text(svg, encoding='utf-8')
print(f'generated {out}')
