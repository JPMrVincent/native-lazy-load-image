/**
 * Native image asynchronous loading lazyLoad, compatible with IE11, suitable for PC, mobile, framework, etc.
 * 
 * Author: Vincent
 * Version: V2 (Refactored for Chaining & Compact Prototype Assignment)
 * Source repository: https://github.com/MeMrVincent/native-lazy-load-image
 */

(function(global, factory) {
  if (typeof exports === 'object' && typeof module !== 'undefined') {
    module.exports = factory();
  } else if (typeof define === 'function' && define.amd) {
    define(factory);
  } else {
    global.LazyLoadImg = factory();
  }
}(this, function() {
  'use strict';

  // Helper: Throttle function to limit event listener invocation frequency
  function throttle(fn, delay) {
    let lastTime = 0;
    return function(...args) {
      const now = Date.now();
      if (now - lastTime >= delay) {
        fn.apply(this, args);
        lastTime = now;
      }
    };
  }

  // Helper: Detect if an element is in the viewport (legacy fallback)
  function testMeet(el, options = {}) {
    const bcr = el.getBoundingClientRect();
    const mw = el.offsetWidth;
    const mh = el.offsetHeight;
    const w = window.innerWidth || document.documentElement.clientWidth;
    const h = window.innerHeight || document.documentElement.clientHeight;

    const boolX = bcr.right >= -options.left && bcr.left <= w + options.right;
    const boolY = bcr.bottom >= -options.top && bcr.top <= h + options.bottom;

    return mw !== 0 && mh !== 0 && boolX && boolY;
  }

  // Canvas cache for transparent base64 placeholder images
  const canvas = document.createElement('canvas');
  if (canvas.getContext) {
    canvas.getContext('2d').globalAlpha = 0;
  }
  const transparentImagesCache = {};

  function getTransparent(src, w, h) {
    const cacheKey = `${w}x${h}`;
    if (transparentImagesCache[cacheKey]) {
      return transparentImagesCache[cacheKey];
    }
    canvas.width = w || 1;
    canvas.height = h || 1;
    let data;
    try {
      data = canvas.toDataURL('image/png');
    } catch (e) {
      data = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; // Safe fallback
    }
    transparentImagesCache[cacheKey] = data;
    return data;
  }

  // Constructor
  function LazyLoadImg(options = {}) {
    // Default configuration options
    this.options = Object.assign({
      el: null, 
      mode: 'default', 
      time: 300, 
      complete: true, 
      diy: {
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center center'
      },
      position: { top: 0, right: 0, bottom: 0, left: 0 },
      before: function(el) {},
      success: function(el) {},
      error: function(el) {}
    }, options);

    this.options.position = Object.assign({}, { top: 0, right: 0, bottom: 0, left: 0 }, options.position);
    this.options.diy = Object.assign({}, { backgroundSize: 'cover', backgroundRepeat: 'no-repeat', backgroundPosition: 'center center' }, options.diy);

    this._observer = null;
    this._scrollHandler = null;
    this._mutationObserver = null;
    this._fallbackPoll = null;

    // If options.el is specified, auto start. Otherwise wait for chain initialization and manual .start()
    if (this.options.el) {
      this.start();
    }
  }

  // Compact Prototype Assignment (Highly cohesive, avoiding loose declarations)
  LazyLoadImg.prototype = {
    constructor: LazyLoadImg,

    // Chainable container selector
    el: function(element) {
      if (typeof element === 'string') {
        this.options.el = document.querySelector(element);
      } else {
        this.options.el = element;
      }
      return this;
    },

    // Chainable configuration setters
    mode: function(modeName) {
      this.options.mode = modeName;
      return this;
    },

    time: function(ms) {
      this.options.time = ms;
      return this;
    },

    position: function(posObj) {
      this.options.position = Object.assign(this.options.position, posObj);
      return this;
    },

    diy: function(diyObj) {
      this.options.diy = Object.assign(this.options.diy, diyObj);
      return this;
    },

    before: function(callback) {
      this.options.before = callback;
      return this;
    },

    success: function(callback) {
      this.options.success = callback;
      return this;
    },

    error: function(callback) {
      this.options.error = callback;
      return this;
    },

    // Initialize monitoring (returns this for chaining)
    start: function() {
      const self = this;
      const options = this.options;

      if (!options.el) {
        console.warn('LazyLoadImg: "el" container DOM is not specified. Falling back to document.body.');
        options.el = document.body;
      }

      // Avoid double start and clean up previous observers
      this.destroy();

      if (window.IntersectionObserver) {
        const rootMargin = `${options.position.top}px ${options.position.right}px ${options.position.bottom}px ${options.position.left}px`;
        
        this._observer = new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            if (entry.isIntersecting) {
              const el = entry.target;
              self.loadImg(el);
              self._observer.unobserve(el);
            }
          });
        }, {
          root: options.el === document.body ? null : options.el,
          rootMargin: rootMargin,
          threshold: 0.01
        });

        this._observeExisting();

        this._mutationObserver = new MutationObserver(function(mutations) {
          mutations.forEach(function(mutation) {
            mutation.addedNodes.forEach(function(node) {
              if (node.nodeType === Node.ELEMENT_NODE) {
                if (node.hasAttribute('data-src')) {
                  self._observer.observe(node);
                }
                const children = node.querySelectorAll('[data-src]');
                children.forEach(function(child) {
                  self._observer.observe(child);
                });
              }
            });
          });
        });
        
        this._mutationObserver.observe(options.el, {
          childList: true,
          subtree: true
        });

      } else {
        const checkVisibility = function() {
          const list = Array.prototype.slice.apply(options.el.querySelectorAll('[data-src]'));
          list.forEach(function(el) {
            if (!el.dataset.lazyLoadImgState && testMeet(el, options.position)) {
              self.loadImg(el);
            }
          });
        };

        checkVisibility();

        this._scrollHandler = throttle(checkVisibility, options.time);

        const target = options.el === document.body ? window : options.el;
        target.addEventListener('scroll', this._scrollHandler, { passive: true });
        window.addEventListener('resize', this._scrollHandler, { passive: true });
        window.addEventListener('orientationchange', this._scrollHandler, { passive: true });

        this._fallbackPoll = setInterval(checkVisibility, 1500);
      }

      return this;
    },

    _observeExisting: function() {
      const self = this;
      const list = this.options.el.querySelectorAll('[data-src]');
      list.forEach(function(el) {
        if (!el.dataset.lazyLoadImgState) {
          self._observer.observe(el);
        }
      });
      return this;
    },

    // Asynchronously load image
    loadImg: function(el) {
      const self = this;
      const options = this.options;

      el.dataset.lazyLoadImgState = 'start';
      options.before.call(this, el);

      const img = new Image();
      img.src = el.dataset.src;

      img.addEventListener('load', function() {
        if (options.mode === 'diy') {
          const w = el.width || el.offsetWidth || 1;
          const h = el.height || el.offsetHeight || 1;
          el.src = getTransparent(el.src, w, h);
          options.diy.backgroundImage = `url(${img.src})`;
          Object.assign(el.style, options.diy);
        } else {
          el.src = img.src;
        }
        
        delete el.dataset.src;
        el.removeAttribute('data-src');
        el.dataset.lazyLoadImgState = 'success';
        
        options.success.call(self, el);
      }, { once: true });

      img.addEventListener('error', function() {
        delete el.dataset.src;
        el.removeAttribute('data-src');
        el.dataset.lazyLoadImgState = 'error';
        
        options.error.call(self, el);
      }, { once: true });

      return this;
    },

    // Completely destroy monitoring structures
    destroy: function() {
      const options = this.options;
      if (!options.el) return this;
      
      const target = options.el === document.body ? window : options.el;

      if (this._observer) {
        this._observer.disconnect();
        this._observer = null;
      }

      if (this._mutationObserver) {
        this._mutationObserver.disconnect();
        this._mutationObserver = null;
      }

      if (this._scrollHandler) {
        target.removeEventListener('scroll', this._scrollHandler);
        window.removeEventListener('resize', this._scrollHandler);
        window.removeEventListener('orientationchange', this._scrollHandler);
        this._scrollHandler = null;
      }

      if (this._fallbackPoll) {
        clearInterval(this._fallbackPoll);
        this._fallbackPoll = null;
      }

      return this;
    }
  };
}));
