# Cloudhaven Beast Park · 云栖奇兽园

A first-person wildlife park spread across eleven floating habitats. Meet 60 animals in your field notes, ride a dragon through the clouds, fish at Starfall Lake and follow a lost whale home.

![Cloudhaven Beast Park](docs/cover.jpg)

## Play offline

1. Download the project using **Code → Download ZIP**, then extract the archive.
2. Open **index.html** and choose **Play in English** or **中文入园**. Use a browser with WebGL 2 and hardware acceleration enabled.
3. Choose **Explore the park** for an open visit. For the guided story, choose **Play · Taking Little Whale Home** or **Watch story**.

The two ready-to-play folders are [play/en](play/en) and [play/zh](play/zh). Each contains its own HTML, CSS and JavaScript. Keep the three files together. No server, account or internet connection is needed to play. For a static game host, zip the contents of one language folder with its index.html at the archive root.

![Bellflower Meadow](docs/meadow.jpg)

## Controls · 操作

| Input | English | 中文 |
| --- | --- | --- |
| WASD · drag | Move and look around | 行走、拖动环顾 |
| Shift · Space | Run and jump | 奔跑、跳跃 |
| E · Q | Interact and invite a companion | 互动、邀请同行 |
| K · M · B | Highlights, map and field notes | 奇观、地图、手记 |
| G · C | Open the camera and save a photo | 取景、拍照 |
| R · F | Ride a dragon and take the controls | 骑龙、自由驾驶 |
| L · Q | Board a balloon and call Aji | 乘气球、呼唤阿霁 |
| T · N | Weather and time of day | 天气、昼夜 |
| U · V | Graphics quality and sound | 画质、声音 |
| H | Visitor guide | 游园指南 |

On touchscreens, use the left stick to move and swipe on the right to look around. During the story, tap the prompts. The park saves visits and field notes in the browser, separately for each language.

## 中文游玩说明

从本页 **Code → Download ZIP** 下载并解压，打开最外层的 **index.html**，选择「中文入园」。也可以单独保留 [play/zh](play/zh) 文件夹，直接打开其中的 index.html。建议开启浏览器硬件加速。

「入园漫游」可自由探索十一处栖地。「送小鲸回家」可亲自互动或观看全程。手机左手控制摇杆，右手滑动转向。手记里可以查找动物，地图可直达各站。中英文进度分别保存在浏览器里。

![Cloudhaven Isles](docs/map.jpg)

## Build from source · 从源码构建

Use Node.js 20 or newer. Run these commands at the repository root.

```sh
npm ci
npm run build
npm test
```

- [src/modules.json](src/modules.json) sets the order of the scene modules. They share a single scope in the browser bundle.
- [src/habitats.js](src/habitats.js), [src/wildlife.js](src/wildlife.js) and [src/cattery.js](src/cattery.js) define residents and behaviors. [src/voyage.js](src/voyage.js) controls the interactive story.
- [locales](locales) contains the English phrase table, layout, story lettering and postcard renderers. [assets](assets) contains the packed textures, portraits, camera positions, narration and whale recordings. Each language uses the same whale track.
- [build.cjs](build.cjs) writes both offline builds. [test.cjs](test.cjs) checks the entry files, scripts, text, saved-game keys and sound cue timing.

源码在 src，英文本地化资源在 locales，游戏素材和音频在 assets。使用 Node.js 20 或更高版本，在项目根目录执行以上三条命令即可重建并检查中英文版本。游玩现成版本无需安装开发工具。