# Starlight Progress / 星光进度条

演示片：[Motion Face · 星光进度条](https://motionface.cc/?recording=1b0c4d12-1b06-42ca-883a-e75f475a9436)

Hana Player 里那条「已播放区会下星光」的进度条，被拆成一个独立的 Remotion 动效项目。
仓库里既有可复用的 React 组件，也有一条 15 秒的演示片；渲染、调色、改速度都不需要回头动播放器。


## 它是什么

- 已播放区不是一条纯色，而是一层 **六区封面色场**：封面按 2 行 × 3 列取样，六个色区各自变成一枚柔光椭圆。
- 色场之上有 **36 颗星**在漂移。六档粒径（1.1 / 1.4 / 1.5 / 1.8 / 2.3 / 2.8 px，以 14 px 条高为基准），每 6 颗里有 1 颗带细十字。
- 每颗星有自己的闪烁周期（2.4–5.8 s）和飞行周期（5.2–8.3 s），周期互质，所以不会整体一起呼吸。
- 星从播放前沿向左漂，越靠左越淡；前沿本身是干净的圆角裁切。拖动时，前沿会出现一片玻璃光片和辉光。
- 六颗星的色相、明度、饱和都从封面六区派生，换封面就换一整套星色。

## 来源

原实现是 `hanako-audio-player-simple`（Hana v2 App，AGPL-3.0）：

| 原文件 | 取走的什么 |
|---|---|
| `ui/index.html` `.strip-sparkles` | 36 条 `strip-flight` 的内联参数（位置、粒径、周期、延迟、颜色槽、十字分组） |
| `ui/style.css` `.progress-*` / `.strip-*` | 轨道叠层、前沿裁切、辉光呼吸、星点闪烁/漂移、玻璃光片、时间字 |
| `ui/app.js` `stripColorField()` | 封面六区 → 色场 / 辉光 / 星色的派生规则 |

原来的动画由浏览器的 `animation-play-state` 控制，暂停/播放会和播放器状态耦合。本项目把所有周期改成 **frame 驱动**：给定 `time` 就能确定任意一帧的星点位置、透明度与缩放，所以 Remotion 的并发渲染不会出现帧间跳变。

原 CSS 里还有两个变量是历史遗留、当前关键帧并不使用：`--spark-left` 与 `--spark-x`。数据仍保留在 `SPARKS` 里，方便对照原实现，但不参与渲染。

## 结构

```
src/
  components/StarlightProgress.tsx   进度条组件（轨道、已播放区、星场、辉光、前沿、时间）
  compositions/StarlightProgressDemo.tsx  15 秒演示片：卡片、镜头、标注、片尾
  lib/palette.ts                     六区色场 / 辉光 / 星色派生
  lib/sparks.ts                      36 条星轨的原始参数
  lib/anim.ts                        CSS keyframe 采样、循环、缓动、确定性随机
  Root.tsx                           Remotion composition
remotion.config.ts                   系统 Chrome、H.264、CRF、像素格式
public/grain.png                     演示片的静态胶片颗粒（256×256，平铺）
docs/extraction.md                   逐项对照表与移植说明
```

## 用法

```tsx
import {StarlightProgress} from './components/StarlightProgress';
import {DEMO_FIELD} from './lib/palette';

<StarlightProgress
  progress={0.42}        // 0..1
  width={964}            // px
  height={24}            // px；14 是生产高度，所有几何按 height/14 线性缩放
  time={seconds}         // 秒，驱动所有周期动画
  field={DEMO_FIELD}     // field / glow / spark 三组颜色
  durationSec={284}
  front={0}              // 0..1，拖动时的玻璃光片强度
/>
```

`height` 是唯一的比例尺。组件内部把 14 px 生产条的每个 px 常量乘以 `height / 14`，所以同一份星轨数据可以渲染 14 px 的真实条、24 px 的演示卡、或 56 px 的微距条。

想要别的封面配色，把 `DEMO_ZONES` 换成六个 `[h, s, l]` 色区，再跑 `buildStripField()` 即可。原播放器是从真实封面像素取主色，这里换成手选色，是为了不依赖外部图片、保证仓库二进制最小。

## 演示片

- 1920 × 1080，30 fps，15 s，H.264 / yuv420p / bt709。
- 分镜：卡片入场 → 进度条点亮 → 播放 → 推入微距（36 颗星 / 十字 / 六区取色）→ 拖动回弹 → 片尾标题。
- 成片约 11 MB（6.2 Mbps），低于 20 MB 的发布线。

```bash
npm install
npm run dev                  # Remotion Studio
npm run render               # 输出 out/starlight-progress.mp4（项目配置 CRF 18）
npm run typecheck
```

渲染机如果没有 `/Applications/Google Chrome.app`，删掉 `remotion.config.ts` 里的 `setBrowserExecutable`，Remotion 会自己下载 Headless Shell。

## 许可

AGPL-3.0。动效常量、色场算法与关键帧来自 AGPL-3.0 的 `hanako-audio-player-simple`，所以这个拆出来的项目沿用同一许可；演示片的画面也按 AGPL-3.0 提供。
