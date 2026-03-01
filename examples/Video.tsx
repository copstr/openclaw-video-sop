import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  interpolate,
  useCurrentFrame,
} from "remotion";

// ==================== 配置 ====================
const FPS = 30;
const TOTAL_DURATION = 75; // 总时长(秒)

// 时间段定义 (秒)
const SCENES = [
  { name: "开场", duration: 5 },
  { name: "创建团队", duration: 10 },
  { name: "安装技能", duration: 10 },
  { name: "工作流程", duration: 25 },
  { name: "提示词", duration: 15 },
  { name: "总结", duration: 10 },
];

// 计算累积帧数
let currentFrame = 0;
const SCENE_FRAMES = SCENES.map((scene) => {
  const start = currentFrame;
  const duration = scene.duration * FPS;
  currentFrame += duration;
  return { ...scene, start, duration };
});

// 颜色配置
const COLORS = {
  bg: "linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)",
  primary: "#00d4ff",
  secondary: "#bd00ff",
  text: "#ffffff",
  textSecondary: "#a0a0a0",
};

// ==================== 组件 ====================

// 开场场景
const SceneIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: COLORS.bg,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        opacity,
      }}
    >
      <div
        style={{
          fontSize: 56,
          fontWeight: "bold",
          color: COLORS.primary,
          textAlign: "center",
          marginBottom: 30,
        }}
      >
        🎬 OpenClaw
      </div>
      <div
        style={{
          fontSize: 32,
          color: COLORS.text,
          textAlign: "center",
        }}
      >
        视频制作经验分享
      </div>
    </div>
  );
};

// 通用内容场景
const ContentScene: React.FC<{
  title: string;
  items: string[];
  emoji: string;
}> = ({ title, items, emoji }) => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [0, 20], [50, 0], {
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: COLORS.bg,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-evenly", // 关键：均匀分布
        alignItems: "center",
        padding: "60px",
        transform: `translateY(${y}px)`,
        opacity,
      }}
    >
      {/* 标题 */}
      <div
        style={{
          fontSize: 52,
          fontWeight: "bold",
          color: COLORS.primary,
          textAlign: "center",
        }}
      >
        {emoji} {title}
      </div>

      {/* 内容列表 */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 30,
          width: "100%",
        }}
      >
        {items.map((item, i) => (
          <div
            key={i}
            style={{
              fontSize: 26,
              color: COLORS.text,
              background: "rgba(255,255,255,0.05)",
              padding: "20px 30px",
              borderRadius: 12,
              borderLeft: `4px solid ${COLORS.secondary}`,
            }}
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
};

// ==================== 主视频组件 ====================
export const TutorialVideo: React.FC = () => {
  return (
    <AbsoluteFill>
      {/* 场景1: 开场 */}
      <Sequence from={SCENE_FRAMES[0].start} durationInFrames={SCENE_FRAMES[0].duration}>
        <Audio src={staticFile("tutorial/voice-1.mp3")} />
        <SceneIntro />
      </Sequence>

      {/* 场景2: 创建团队 */}
      <Sequence from={SCENE_FRAMES[1].start} durationInFrames={SCENE_FRAMES[1].duration}>
        <Audio src={staticFile("tutorial/voice-2.mp3")} />
        <ContentScene
          emoji="👥"
          title="创建视频团队"
          items={[
            "video-operator: 运营策划",
            "video-creator: 脚本创作 & 渲染",
            "video-designer: 封面设计",
          ]}
        />
      </Sequence>

      {/* 场景3: 安装技能 */}
      <Sequence from={SCENE_FRAMES[2].start} durationInFrames={SCENE_FRAMES[2].duration}>
        <Audio src={staticFile("tutorial/voice-3.mp3")} />
        <ContentScene
          emoji="📦"
          title="安装技能包"
          items={["Remotion 视频工具包", "Video Cog 长视频生成", "视频生成技能"]}
        />
      </Sequence>

      {/* 场景4: 工作流程 */}
      <Sequence from={SCENE_FRAMES[3].start} durationInFrames={SCENE_FRAMES[3].duration}>
        <Audio src={staticFile("tutorial/voice-4.mp3")} />
        <ContentScene
          emoji="⚙️"
          title="工作流程"
          items={["给出视频主题", "Agent 团队自动策划", "生成脚本 & 配音", "Remotion 渲染成品"]}
        />
      </Sequence>

      {/* 场景5: 提示词 */}
      <Sequence from={SCENE_FRAMES[4].start} durationInFrames={SCENE_FRAMES[4].duration}>
        <Audio src={staticFile("tutorial/voice-5.mp3")} />
        <ContentScene
          emoji="💬"
          title="提示词示例"
          items={["帮我做一个竖版视频", "时长 60 秒，科技感风格", "剩下的交给 Agent 自动完成"]}
        />
      </Sequence>

      {/* 场景6: 总结 */}
      <Sequence from={SCENE_FRAMES[5].start} durationInFrames={SCENE_FRAMES[5].duration}>
        <Audio src={staticFile("tutorial/voice-6.mp3")} />
        <ContentScene
          emoji="✅"
          title="总结"
          items={["创建团队 → 安装技能", "提示词交互", "全流程自动化"]}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

export default TutorialVideo;
