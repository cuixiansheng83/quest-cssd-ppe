# CSSD护士PPE职业防护VR训练

这是一个可在 Meta Quest 3S 的浏览器中运行的 WebXR 训练程序，内容围绕消毒供应中心护士个人职业防护 PPE 的穿戴、脱卸和考核流程。

## 文件

- `index.html`：入口页面
- `app.js`：Three.js / WebXR 训练逻辑
- `style.css`：桌面预览界面
- `assets/ppe-cover.png`：课程封面图

## 电脑预览

在当前目录运行：

```bash
python3 -m http.server 4173
```

然后打开：

```text
http://localhost:4173/
```

电脑预览可用鼠标点击 PPE 项目。

## Quest 3S 运行

Quest Browser 进入 VR 需要 HTTPS 页面。推荐把整个 `quest-cssd-ppe` 文件夹部署到 HTTPS 站点，例如 GitHub Pages、Netlify、Vercel 或医院内网的 HTTPS 静态服务器。

部署后，在 Meta Quest 3S 中打开 HTTPS 地址，点击“进入 Quest VR”，用控制器射线选择 PPE 项目。

## 训练内容

穿戴流程：

1. 手卫生
2. 更换专用鞋
3. 佩戴圆帽
4. 佩戴医用外科口罩
5. 穿隔离衣
6. 佩戴防护面屏
7. 戴防护手套
8. 安全检查

脱卸流程：

1. 脱防护手套
2. 手卫生
3. 摘防护面屏
4. 脱隔离衣
5. 手卫生
6. 摘医用外科口罩
7. 摘圆帽并更鞋
8. 最终手卫生

## 可继续扩展

- 接入语音提示和错误讲评
- 增加院感暴露事件处置题
- 加入分区漫游、器械回收区和灭菌包装区
- 打包为 Unity / APK 原生版本
