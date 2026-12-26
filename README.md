<p align="center"><a href="https://taozuoban.pages.dev/"><img width="100%" src="docs/hero.png" alt="好味道，桃作伴。小满、桃桃和醋醋在桃园里迎接你，点击进入展厅"></a></p>

<h1 align="center">桃作伴 · 衡水桃醋展厅</h1>

<p align="center"><b>简体中文</b>　·　<a href="README.en.md">English</a>　·　<a href="https://taozuoban.pages.dev/"><b>进入展厅</b></a>　·　<a href="https://github.com/Lcian-Dou/TaoZuoBan/releases/tag/v1.0.0">v1.0.0</a></p>

<p align="center"><img src="docs/stack.svg" width="384" alt="JavaScript · Three.js r170 · WebGL · MIT"></p>

一颗深州蜜桃，怎样从枝头走上餐桌？跟着小满翻开画卷，转一转桃醋瓶，最后去市集找店员聊聊。这个展厅把包装、插画和文创做成了可以亲手把玩的展品。

## 先逛一圈

<p align="center"><a href="https://taozuoban.pages.dev/#home"><img width="32%" src="docs/book.gif" alt="滑动画卷，从桃子成熟到采摘、酿醋与装盒"></a> <a href="https://taozuoban.pages.dev/#home"><img width="32%" src="docs/friends.png" alt="桃园三只，点选小满、桃桃和醋醋切换故事"></a> <a href="https://taozuoban.pages.dev/#pack"><img width="32%" src="docs/wine.gif" alt="滚动切换四款瓶贴，瓶身旋转，背景随款式换色"></a></p>

| 去哪里 | 试试看 |
| --- | --- |
| [桃园画卷](https://taozuoban.pages.dev/#home) | 下滑跟着蜜桃走完六幕，左右拖动可以翻页。 |
| [双瓶礼盒](https://taozuoban.pages.dev/#show/gift/0) | 揭开盒盖，看看两瓶桃醋怎样装进盒子。 |
| [文创雨伞](https://taozuoban.pages.dev/#show/umbrella/0) | 撑开伞面，再慢慢收起，观察图案怎样沿伞骨折叠。 |

<p align="center"><a href="https://taozuoban.pages.dev/"><img src="docs/visit.png" width="156" alt="扫码打开桃作伴正式展厅"></a><br><a href="https://taozuoban.pages.dev/">手机扫码或点这里体验</a></p>

收藏和集章进度保存在当前浏览器里。下次用同一浏览器打开同一网址，就能接着逛。集齐六枚印章，可以领取四季签名纪念卡。

## 本地运行

安装 Node.js 20 或更新版本，在仓库根目录运行以下命令。预览自带已打包的 3D 引擎，无需先安装依赖。

```sh
node demo.cjs
```

打开 [本地预览](http://127.0.0.1:4173/)，按 `Ctrl+C` 停止。预览用标有文件名的占位图展示布局与交互，隐藏音乐和短片入口。要看真实图案、透明轮廓和手机预渲染效果，请打开[完整展厅](https://taozuoban.pages.dev/)。

## 从哪里开始改

| 目标 | 入口 |
| --- | --- |
| 调整布局和昼夜主题 | [index.html](index.html) · [style.css](style.css) · [gallery.js](gallery.js) |
| 修改画卷和手势 | [orchard.js](orchard.js) · [play.js](play.js) |
| 添加展品和交互 | [catalog.js](catalog.js) · [app.js](app.js) · [studio.js](studio.js) |
| 调整立体模型和空间 | [model.mjs](model.mjs) · [more-models.mjs](more-models.mjs) · [places.mjs](places.mjs) · [walk.mjs](walk.mjs) |

修改模型源码后，运行以下命令重新生成 `engine.js`，然后重启预览。

```sh
npm install
npm run build
```

[图片尺寸清单](media-sizes.json)列出了所需文件名和尺寸。若要换成自己的素材，将图片放入 `media/` 并用普通静态服务器打开网站。`demo.cjs` 始终提供占位图。

## 版本记录

[**v1.0.0 · 首次开源**](https://github.com/Lcian-Dou/TaoZuoBan/releases/tag/v1.0.0)　公开画卷、立体产品、互动空间、收藏与集章的实现，附带本地演示。

## 作者与使用范围

创作者 [逗号不方 · Lcian-Dou](https://github.com/Lcian-Dou)。原创程序代码采用 [MIT 许可证](LICENSE)，Three.js 沿用[上游许可](LICENSE-three.txt)。

本页截图与动图仅用于展示项目。品牌标识、角色、插画、包装设计、纪念卡和音视频不随代码授权。制作自己的展厅时，请替换品牌信息并使用有权使用的素材。
