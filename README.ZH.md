# Native Lazy Load Image

[English](README.md) | [简体中文](README.ZH.md) | [日本語](README.JA.md)

- **作者**: Vincent
- **版本**: V2 (高性能双轨版)

原生图片异步延迟加载组件（LazyLoad），兼容 IE11，适用于 PC 端、移动端、动态单页面应用（SPA）等。

---

## 🚀 V2 版本核心特性

1. **双轨检测策略**：
   - **IntersectionObserver (现代浏览器优先)**：使用浏览器原生的交叉监测机制，完全在底层合成线程中运行，最大程度保障页面滑动时的丝滑性能。
   - **Scroll 事件监听 + 节流 (老旧浏览器降级)**：在不支持的浏览器（如 IE11）下自动优雅降级为传统的滚动/缩放监听，并通过 **节流函数 (Throttle)** 严格控制触发频率，杜绝高频触发带来的 CPU 性能损耗。
2. **动态 DOM 节点自动监听**：
   - 在支持 `IntersectionObserver` 的现代浏览器中，本组件在初始化时会自动注册 `MutationObserver`。当页面动态插入新的图片节点时（例如下拉刷新、列表无限加载、SPA 路由切换），无需重复实例化或手动调用 `.start()`，组件能够自动捕捉新节点并注册懒加载观察。
3. **彻底释放资源 (`destroy`)**：
   - 支持彻底注销所有事件监听、观察器和定时任务，有效防止单页面应用中因页面卸载导致的内存泄露。

---

## 🛠 使用方法

### 1. 引入脚本与 HTML 标记
```html
<!-- 引入懒加载脚本 -->
<script type="text/javascript" src="lazyImg.js"></script>

<!-- 使用 data-src 存放真实图片地址 -->
<div class="dom">
  <li>
    <img data-src="image-url" src="placeholder.jpg" alt="Demo Image" />
  </li>
</div>
```

### 2. 初始化

对于绝大部分普通场景，客户端**无需显式传入任何其他可选参数（均可缺省）**，只需传入目标容器即可：

#### 💡 极简调用（其余参数全部缺省）
* **链式调用（推荐）：**
  ```js
  const lazyLoader = new LazyLoadImg()
    .el('.dom')
    .start();
  ```
* **构造函数传参：**
  ```js
  const lazyLoader = new LazyLoadImg({
    el: document.querySelector('.dom')
  });
  ```

---

#### 🛠 自定义配置与默认参数
如果您需要按需覆盖某些配置，可选择性地传入特定属性（未传入的属性将自动使用组件内置的缺省默认值）：

##### 方式 A：链式配置（默认值参考）
```js
const lazyLoader = new LazyLoadImg()
  .el(document.body) // 监听的容器，默认是 document.body
  .mode('default')   // 模式，默认是 'default'，可选 'diy'
  .time(300)          // 节流延迟毫秒数，默认是 300
  .complete(true)     // 是否对已加载完成的图片忽略，默认是 true
  .position({ top: 0, right: 0, bottom: 0, left: 0 }) // 视口外缓冲边距，默认全为 0
  .diy({
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center center'
  }) // mode: 'diy' 时的背景图 CSS 样式，默认值如上
  .before(function(el) {})  // 开始加载前的回调，默认空函数
  .success(function(el) {}) // 加载成功的回调，默认空函数
  .error(function(el) {})   // 加载失败的回调，默认空函数
  .start();
```

##### 方式 B：构造函数配置（默认值参考）
```js
const lazyLoader = new LazyLoadImg({
  el: document.body,
  mode: 'default',
  time: 300,
  complete: true,
  position: { top: 0, right: 0, bottom: 0, left: 0 },
  diy: {
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center center'
  },
  before: function(el) {},
  success: function(el) {},
  error: function(el) {}
});
```

---

## 💡 配置参数

| 参数 | 类型 | 默认值 | 描述 |
| :--- | :--- | :--- | :--- |
| `el` | `HTMLElement` | `document.body` | 需要监听的容器 DOM 元素。 |
| `mode` | `String` | `'default'` | `'default'` 会替换图片的 `src`；`'diy'` 会将图片设为元素的 `backgroundImage`，同时用一张透明 Base64 占位图覆盖 `src`。 |
| `time` | `Number` | `300` | 滚动监听事件触发的节流防抖时间（毫秒）。 |
| `complete` | `Boolean` | `true` | 是否在全部图片加载完后自动停止定时器检测（注：降级轨道有效，IntersectionObserver 自动处理动态 DOM 检测）。 |
| `position` | `Object` | `{top:0,right:0,bottom:0,left:0}` | 可视区域边缘的缓冲边距，使图片在滑入屏幕前提前进行预加载。 |
| `diy` | `Object` | `{backgroundSize:"cover", backgroundRepeat:"no-repeat", backgroundPosition:"center center"}` | 当 `mode: 'diy'` 时，应用到元素上的内联 CSS 样式。 |
| `before` | `Function` | `function(el) {}` | 图片开始发起加载请求前的生命周期回调。 |
| `success` | `Function` | `function(el) {}` | 图片异步加载成功后的生命周期回调。 |
| `error` | `Function` | `function(el) {}` | 图片异步加载失败（或地址失效）后的生命周期回调。 |
