# 芸芸众生 · 镜中的五次盛放

《美少女万华镜》系列非官方同人 MV 的三维场景集。用 Three.js 和 WebGL 2 重建旅馆、花田、梦中的黑河与重逢的公园。含五部正作的场景及结局意象。

**[在线浏览 67 个三维场景](https://roseofcyan-cyber.github.io/biman-3d-gallery/)**　·　[下载 GLB 模型](https://github.com/roseofcyan-cyber/biman-3d-gallery/releases/tag/v1.0.0)　·　[下载离线版](https://github.com/roseofcyan-cyber/biman-3d-gallery/archive/refs/heads/main.zip)

![萤火池放晴，树下成片的勿忘草](art/S15.jpg)

| [蔷薇](https://roseofcyan-cyber.github.io/biman-3d-gallery/#S11) | [勿忘草](https://roseofcyan-cyber.github.io/biman-3d-gallery/#S16) | [向日葵](https://roseofcyan-cyber.github.io/biman-3d-gallery/#S25) | [白百合](https://roseofcyan-cyber.github.io/biman-3d-gallery/#S32) | [彼岸花](https://roseofcyan-cyber.github.io/biman-3d-gallery/#S37) |
|:--:|:--:|:--:|:--:|:--:|
| ![蔷薇](art/S11.jpg) | ![勿忘草](art/S16.jpg) | ![向日葵](art/S25.jpg) | ![白百合](art/S32.jpg) | ![彼岸花](art/S37.jpg) |

## 从哪一镜开始

- **S01–04**　夜访阿紫旅馆。走过石板路和中庭，在人偶之间找到朱绢万华镜。
- **S11、16、25、32、37**　五种花分别建模。镜心留下一朵或一簇，外围由两圈共 24 面斜镜反射。
- **S21–23**　同一片土地上，幼苗破土、展叶，最后铺开向日葵花田。
- **S43–44**　人偶之间隐入灰紫雾。雾散后，河面与旋涡同时出现。另有 S44A、S44B 两个独立视角。
- **S60–61**　镜筒停在木板上，太阳渐低，金边染暖，影子沿木纹拉长。

| 夜里的旅馆 | 梦里遥远的黑河 | 长椅上的夕照 |
|:--:|:--:|:--:|
| ![中庭](art/S02.jpg) | ![黑河](art/S44.jpg) | ![长椅](art/S61.jpg) |

## 离线浏览与源码

下载并解压离线版，双击 `index.html` 进入画廊。也可以只复制 `view/` 下任意一镜的 HTML，在支持 WebGL 2 的浏览器中直接打开。场景按需加载，关闭后回到目录。高密度植被场景建议在桌面浏览器中观看。

按住鼠标左键旋转视角，滚轮缩放，右键拖动平移。按空格播放运镜，双击画面复位。可以切换光照和素模查看几何细节。

| 路径 | 说明 |
| --- | --- |
| [src/scenes.json](src/scenes.json) | 各镜参数与模块顺序 |
| [src/models](src/models) | 主要场景建模代码，复用的场景按最早使用的镜号命名 |
| [src/modules](src/modules) | 旅馆、花瓣、斜镜、光影与交互等共用代码 |
| [view](view) | 可独立运行的 67 个页面 |
| [tools/build.py](tools/build.py) | 在仓库根目录运行 `python tools/build.py` 重新生成交互页面，仅使用 Python 3 标准库 |

[发行版](https://github.com/roseofcyan-cyber/biman-3d-gallery/releases/tag/v1.0.0)按章提供 10 份场景压缩包及 5 个单独花模。GLB 可在 Blender 等软件里查看。动态阴影、体积雾、万华镜反射和部分形变由网页着色器或脚本驱动，通用 GLB 查看器中的表现会有差别。

## 关于项目

本项目采用 AI 辅助编程，主要使用 JavaScript、Three.js、GLSL 和程序化材质。场景按 30 帧动画时间轴制作，共 65 镜、8,506 帧。三维页面用于逐镜观察构图、物件和光线。原曲、游戏文件、剧本、原画和完整 MV 不随项目分发。

原作设定、名称及相关权利归各自权利人所有。场景基于画面参考重新建模，画外空间及部分细节含创作推演。此项目与原作发行方没有隶属关系。

内置 Three.js r160，保留其 [MIT 许可和版权声明](src/vendor/THREE-LICENSE.txt)。
