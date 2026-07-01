# Native Lazy Load Image

[English](README.md) | [简体中文](README.ZH.md) | [日本語](README.JA.md)

- **著者**: Vincent
- **バージョン**: V2 (高性能デュアルトラック版)

IE11との互換性を備え、PC、モバイル、シングルページアプリケーション（SPA）などの動的コンテンツに対応した、ネイティブ非同期画像遅延ロード（LazyLoad）コンポーネント。

---

## 🚀 V2 の主な特徴

1. **デュアルトラック検出戦略**:
   - **IntersectionObserver (モダンブラウザ優先)**: ブラウザネイティブの交差監視 API を使用し、レンダリングスレッドで処理を行うことで、スクロール時のパフォーマンスを最大限に引き出します。
   - **スクロールイベント監視 + スロットリング (古いブラウザへのフォールバック)**: サポートしていないブラウザ（IE11など）ではスロットリングされたスクロール/リサイズイベント監視に自動で切り替わり、高頻度のトリガーによるCPU負荷を完全にカットします。
2. **動的DOMの自動監視**:
   - `IntersectionObserver` が有効な場合、`MutationObserver` が自動的に併用されます。無限スクロールやSPAでのページ遷移によって新しい画像ノードが動的に挿入された際、手動で再初期化や `.start()` を呼び出すことなく、コンポーネントが自動的に新ノードを検知して遅延ロード監視に追加します。
3. **完全なメモリ解放 (`destroy`)**:
   - すべてのイベントリスナー、オブザーバー、タイマー処理を完全に解除し、SPA開発において懸念されるメモリリークを確実に防止します。

---

## 🛠 使用方法

### 1. スクリプトのインポートとHTMLマークアップ
```html
<!-- コンポーネントスクリプトのロード -->
<script type="text/javascript" src="lazyImg.js"></script>

<!-- data-src に実際の画像URLを格納 -->
<div class="dom">
  <li>
    <img data-src="image-url" src="placeholder.jpg" alt="Demo Image" />
  </li>
</div>
```

### 2. 初期化

ほとんどの一般的なユースケースにおいて、クライアントは**他のオプションパラメータを明示的に渡す必要はありません（すべて省略可能です）**。ターゲットとするコンテナのみを指定してください：

#### 💡 最小限の設定（他のパラメータはすべて省略）
* **チェーンメソッド（推奨）：**
  ```js
  const lazyLoader = new LazyLoadImg()
    .el('.dom')
    .start();
  ```
* **コンストラクタによる引数指定：**
  ```js
  const lazyLoader = new LazyLoadImg({
    el: document.querySelector('.dom')
  });
```

---

#### 🛠 カスタム設定とデフォルト値
デフォルト設定の一部を上書きしたい場合のみ、対象のプロパティを選択的に渡すことができます（指定されなかったプロパティは自動的にコンポーネント内蔵のデフォルト値が適用されます）：

##### 方法 A: チェーンメソッドによる設定 (デフォルト値参考)
```js
const lazyLoader = new LazyLoadImg()
  .el(document.body)  // 監視対象コンテナ、デフォルトは document.body
  .mode('default')    // モード、デフォルトは 'default'、'diy' も選択可能
  .time(300)          // スロットリング遅延（ミリ秒）、デフォルトは 300
  .complete(true)     // ロード完了時に監視ループを停止するかどうか、デフォルトは true
  .position({ top: 0, right: 0, bottom: 0, left: 0 }) // 読み込みバッファマージン、デフォルトはすべて 0
  .diy({
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center center'
  }) // mode: 'diy' 時のCSSスタイル、デフォルト値は上記
  .before(function(el) {})  // 画像ロード開始前のコールバック、デフォルトは空関数
  .success(function(el) {}) // 画像ロード成功時のコールバック、デフォルトは空関数
  .error(function(el) {})   // 画像ロード失敗時のコールバック、デフォルトは空関数
  .start();
```

##### 方法 B: コンストラクタによる設定 (デフォルト値参考)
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

## 💡 設定オプション

| パラメータ | 型 | デフォルト値 | 説明 |
| :--- | :--- | :--- | :--- |
| `el` | `HTMLElement` | `document.body` | 監視対象とする親コンテナDOM。 |
| `mode` | `String` | `'default'` | `'default'` は画像の `src` を直接置換します。`'diy'` は画像を背景画像 (`backgroundImage`) として設定し、`src` には透明なBase64プレースホルダー画像を設定します。 |
| `time` | `Number` | `300` | スクロールイベントに対するスロットリング遅延時間（ミリ秒）。 |
| `complete` | `Boolean` | `true` | すべての画像読み込み完了時に監視タイマーを停止するかどうか（注：レガシーブラウザ向けフォールバックでのみ有効。IntersectionObserver では自動的に最適化されます）。 |
| `position` | `Object` | `{top:0,right:0,bottom:0,left:0}` | 可視領域の境界バッファ。画面内に入る前に画像を先行読み込みさせることができます。 |
| `diy` | `Object` | `{backgroundSize:"cover", backgroundRepeat:"no-repeat", backgroundPosition:"center center"}` | `mode: 'diy'` の際に要素に適用されるインラインCSSスタイル。 |
| `before` | `Function` | `function(el) {}` | 画像読み込み開始前に発火するライフサイクルコールバック。 |
| `success` | `Function` | `function(el) {}` | 画像読み込み完了時に発火するライフサイクルコールバック。 |
| `error` | `Function` | `function(el) {}` | 画像読み込み失敗時に発火するライフサイクルコールバック。 |
