# 🎬 视频制作速查卡

## 30秒快速启动

```bash
# 1. 创建项目
./make-video.sh "项目名" "视频主题" 60

# 2. 生成中文配音
/Users/drivevr/Library/Python/3.9/bin/edge-tts \
  --voice zh-CN-XiaoxiaoNeural \
  --text "配音文本" \
  --write-media voice.mp3

# 3. 渲染视频
cd /Users/drivevr/remotion-studio
npx remotion render src/index.tsx VideoWorkflowDemo out/video.mp4

# 4. 复制输出
cp out/video.mp4 ../projects/项目名/output/
```

---

## 核心提示词模板

### 给 OpenClaw 的任务指令
```
帮我做一个关于【主题】的竖版视频：
- 时长：60秒
- 风格：科技感
- 配音：中文女声
- 注意：使用 edge-tts (zh-CN-XiaoxiaoNeural)
```

### 生成脚本
```
生成视频脚本，要求：
1. 分3-6段，每段独立配音
2. 每段包含：时间段、配音文本、画面描述
3. 开头抓人，结尾有CTA
4. 输出TTS分段表格
```

---

## 关键参数

| 参数 | 值 | 说明 |
|------|-----|------|
| 尺寸 | 1080x1920 | 竖版 9:16 |
| 帧率 | 30fps | 标准 |
| 时长计算 | 秒×30=帧数 | 60秒=1800帧 |
| 中文语音 | zh-CN-XiaoxiaoNeural | 女声 |
| 中文语音 | zh-CN-YunjianNeural | 男声 |

## 9:16 竖版排版规范

**文字大小:**
| 元素 | 大小 | 用途 |
|------|------|------|
| 主标题 | 48-56px | 场景标题 |
| 副标题 | 28-32px | 副文本 |
| 正文 | 22-26px | 列表、描述 |
| 小字 | 18-20px | 标签、备注 |

**布局原则:**
```typescript
// ✅ 垂直均匀分布（不要挤在上方！）
<div style={{
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-evenly",
  height: "100%",
  padding: "50px",
}}>
```

**文件名规范:**
```
{project-name}_{YYYYMMDD}_{HHMMSS}.mp4
示例: lobster-tutorial_20260301_032011.mp4
```

---

## 常见问题

**Q: 配音是英文？**
```bash
# 改用 edge-tts
edge-tts --voice zh-CN-XiaoxiaoNeural --text "中文" --write-media out.mp3
```

**Q: 视频渲染失败？**
- 检查 Composition 是否添加到 Root.tsx
- 检查配音文件路径是否正确

**Q: 音画不同步？**
- 检查实际配音时长
- 调整 durationInFrames 匹配

**Q: 内容挤在屏幕上方？**
```typescript
// ✅ 使用 space-evenly 均匀分布
justifyContent: "space-evenly"
height: "100%"
```

**Q: 场景间有空白静止画面？**
```typescript
// ❌ 不要添加 PAUSE_FRAMES
// ✅ 场景无缝衔接
<Sequence from={startFrame + duration * FPS}>
```

---

## 文件位置速查

| 用途 | 路径 |
|------|------|
| SOP 完整流程 | `WORKFLOW-SOP.md` |
| 一键创建脚本 | `make-video.sh` |
| Remotion 环境 | `/Users/drivevr/remotion-studio/` |
| 配音文件 | `remotion-studio/public/{项目}/` |
| 项目目录 | `projects/{项目}/` |

---

*打印此页，贴在工作区随时查阅* 🖨️
