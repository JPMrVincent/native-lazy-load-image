# Native Lazy Load Image

[English](README.md) | [简体中文](README.ZH.md) | [日本語](README.JA.md)

- **Author**: Vincent
- **Version**: V2 (High Performance Dual-Track Version)

Native asynchronous image lazy loader, compatible with IE11, suitable for PC, mobile, dynamic single page apps (SPA), etc.

---

## 🚀 Key Features in V2

1. **Dual-Track Detection**:
   - **IntersectionObserver (Modern browsers)**: Uses browser-native visibility detection which runs on the compositor thread for maximum performance.
   - **Scroll Listener + Throttle (Legacy fallback)**: Automatically downgrades to throttled scroll/resize listeners on older browsers (like IE11) to eliminate heavy CPU workloads from high-frequency triggers.
2. **Automatic Dynamic Node Observation**:
   - Integrates `MutationObserver` when `IntersectionObserver` is active. Automatically monitors container child-node insertions and attaches lazy observation on newly added `[data-src]` elements (e.g. infinite scrolling, SPA page navigation) without requiring manual initialization.
3. **Robust Cleanup (`destroy`)**:
   - Completely removes all observers, scroll listeners, and timers to prevent memory leaks in modern JS applications.

---

## 🛠 How to Use

### 1. Include Script & HTML Markup
```html
<!-- Load the component script -->
<script type="text/javascript" src="lazyImg.js"></script>

<!-- Add images using data-src -->
<div class="dom">
  <li>
    <img data-src="image-url" src="placeholder.jpg" alt="Demo Image" />
  </li>
</div>
```

### 2. Initialize

For most general use cases, the client **does not need to provide any optional parameters (they can all be omitted)**. Only the target container is required:

#### 💡 Minimal Configuration (Omit all optional parameters)
* **Chainable (Recommended):**
  ```js
  const lazyLoader = new LazyLoadImg()
    .el('.dom')
    .start();
  ```
* **Constructor Parameter:**
  ```js
  const lazyLoader = new LazyLoadImg({
    el: document.querySelector('.dom')
  });
```

---

#### 🛠 Custom Configuration & Defaults
If you need to override specific settings, you can selectively pass them in (any unprovided values will automatically fallback to the built-in defaults):

##### Option A: Chainable Configuration (Default values reference)
```js
const lazyLoader = new LazyLoadImg()
  .el(document.body)  // Target container, default is document.body
  .mode('default')    // Mode, default is 'default', optionally 'diy'
  .time(300)          // Throttle delay in ms, default is 300
  .complete(true)     // Disables polling when all loaded, default is true
  .position({ top: 0, right: 0, bottom: 0, left: 0 }) // Visibility offsets, default is all 0
  .diy({
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center center'
  }) // Custom style for mode: 'diy', default as shown above
  .before(function(el) {})  // Lifecycle hook, default empty function
  .success(function(el) {}) // Lifecycle hook, default empty function
  .error(function(el) {})   // Lifecycle hook, default empty function
  .start();
```

##### Option B: Constructor Configuration (Default values reference)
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

## 💡 Configurations

| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `el` | `HTMLElement` | `document.body` | Container element to monitor. |
| `mode` | `String` | `'default'` | `'default'` updates image `src`. `'diy'` sets image as `backgroundImage` and sets `src` to a transparent base64 placeholder. |
| `time` | `Number` | `300` | Throttle/debounce check delay in milliseconds for scroll listeners. |
| `complete` | `Boolean` | `true` | Auto disconnects polling when finished (only applies to legacy fallback scroll listener). |
| `position` | `Object` | `{top:0,right:0,bottom:0,left:0}` | Visible viewport expansion boundaries to load images before they hit the screen. |
| `diy` | `Object` | `{backgroundSize:"cover", backgroundRepeat:"no-repeat", backgroundPosition:"center center"}` | Custom inline styles applied to the element when `mode: 'diy'`. |
| `before` | `Function` | `function(el) {}` | Lifecycle hook triggered right before loading begins. |
| `success` | `Function` | `function(el) {}` | Lifecycle hook triggered when loading finishes successfully. |
| `error` | `Function` | `function(el) {}` | Lifecycle hook triggered when loading fails. |
