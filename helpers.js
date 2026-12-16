// cp_tpl core modules v16
// COMMIT TO PURGE LATEST 

(function (window, document) {
  'use strict';

  window.cp_tpl = window.cp_tpl || {};

  var GTM_IDS = {
    skyeng: 'GTM-W9V46F',
    skysmart: 'GTM-MBGZXZJ',
    b2b: 'GTM-W5SMTKB'
  };

  var loadedGtm = {};

  window.cp_tpl.gtm = function (config) {
    var options = normalizeGtmConfig(config);

    if (!options.id) {
      logError('GTM id is required');
      return;
    }

    var dataLayerName = options.dataLayer || 'dataLayer';
    var registryKey = options.id + ':' + dataLayerName;

    if (loadedGtm[registryKey]) {
      return;
    }

    loadedGtm[registryKey] = true;

    window[dataLayerName] = window[dataLayerName] || [];

    window[dataLayerName].push({
      'gtm.start': new Date().getTime(),
      event: 'gtm.js'
    });

    var firstScript = document.getElementsByTagName('script')[0];
    var gtmScript = document.createElement('script');
    var dataLayerParam = dataLayerName !== 'dataLayer' ? '&l=' + dataLayerName : '';

    gtmScript.async = true;
    gtmScript.src = 'https://www.googletagmanager.com/gtm.js?id=' + options.id + dataLayerParam;

    firstScript.parentNode.insertBefore(gtmScript, firstScript);
  };

  function normalizeGtmConfig(config) {
    if (typeof config === 'string') {
      return {
        id: GTM_IDS[config] || config,
        brand: GTM_IDS[config] ? config : null,
        dataLayer: 'dataLayer'
      };
    }

    if (typeof config === 'object' && config !== null) {
      return {
        id: config.id || GTM_IDS[config.brand],
        brand: config.brand || null,
        dataLayer: config.dataLayer || 'dataLayer'
      };
    }

    return {};
  }

  function logError(message) {
    if (window.console && window.console.error) {
      window.console.error('[cp_tpl.gtm] ' + message);
    }
  }

})(window, document);

(function (window, document) {
  'use strict';

  var cp = window.cp_tpl = window.cp_tpl || {};

  var zoomItems = [];
  var zoomRegistry = {};
  var zoomResizeBound = false;
  var zoomRafId = null;

  cp.zoom = function (config) {
    var options = normalizeZoomConfig(config);

    if (!options.selector) {
      logError('zoom', 'selector is required');
      return;
    }

    var key = [
      options.selector,
      options.breakpoint,
      options.desktopBase,
      options.mobileBase,
      options.desktopVar,
      options.mobileVar,
      options.mode
    ].join('|');

    if (zoomRegistry[key]) {
      return;
    }

    zoomRegistry[key] = true;
    zoomItems.push(options);

    injectZoomCSS(options);
    updateZoomVars(options);
    bindZoomResize();
  };

  function normalizeZoomConfig(config) {
    if (typeof config === 'string') {
      config = {
        selector: config
      };
    }

    config = config || {};

    var desktopBase = config.desktopBase || 1200;
    var mobileBase = config.mobileBase || 376;
    var mode = config.mode || config.only || 'both';

    if (Array.isArray(config.devices)) {
      if (config.devices.length === 1) {
        mode = config.devices[0];
      } else {
        mode = 'both';
      }
    }

    if (mode === 'mob') mode = 'mobile';
    if (mode === 'desk') mode = 'desktop';

    return {
      selector: config.selector,
      breakpoint: config.breakpoint || 640,

      desktopBase: desktopBase,
      mobileBase: mobileBase,

      desktopVar: config.desktopVar || '--z' + desktopBase,
      mobileVar: config.mobileVar || '--z' + mobileBase,

      mode: mode === 'mobile' || mode === 'desktop' ? mode : 'both'
    };
  }

  function injectZoomCSS(options) {
    var styleId = 'cp_tpl_zoom_' + hashString([
      options.selector,
      options.breakpoint,
      options.desktopVar,
      options.mobileVar,
      options.mode
    ].join('|'));

    if (document.getElementById(styleId)) {
      return;
    }

    var rules = [];

    if (options.mode === 'desktop' || options.mode === 'both') {
      rules.push(
        '@media (min-width: ' + options.breakpoint + 'px) {',
        '  ' + options.selector + ' {',
        '    zoom: var(' + options.desktopVar + ', 1);',
        '  }',
        '}'
      );
    }

    if (options.mode === 'mobile' || options.mode === 'both') {
      rules.push(
        '@media (max-width: ' + (options.breakpoint - 1) + 'px) {',
        '  ' + options.selector + ' {',
        '    zoom: var(' + options.mobileVar + ', 1);',
        '  }',
        '}'
      );
    }

    var style = document.createElement('style');
    style.id = styleId;
    style.innerHTML = rules.join('\n\n');

    document.head.appendChild(style);
  }

  function updateZoomVars(options) {
    var width = window.innerWidth || document.documentElement.clientWidth;

    if (options.mode === 'desktop' || options.mode === 'both') {
      document.documentElement.style.setProperty(
        options.desktopVar,
        width / options.desktopBase
      );
    }

    if (options.mode === 'mobile' || options.mode === 'both') {
      document.documentElement.style.setProperty(
        options.mobileVar,
        width / options.mobileBase
      );
    }
  }

  function updateAllZoomVars() {
    zoomItems.forEach(function (options) {
      updateZoomVars(options);
    });
  }

  function bindZoomResize() {
    if (zoomResizeBound) {
      return;
    }

    zoomResizeBound = true;

    window.addEventListener('resize', function () {
      if (zoomRafId) {
        window.cancelAnimationFrame(zoomRafId);
      }

      zoomRafId = window.requestAnimationFrame(function () {
        updateAllZoomVars();
        zoomRafId = null;
      });
    });
  }

  function hashString(value) {
    var hash = 0;
    var i;
    var chr;

    if (value.length === 0) {
      return hash;
    }

    for (i = 0; i < value.length; i++) {
      chr = value.charCodeAt(i);
      hash = ((hash << 5) - hash) + chr;
      hash |= 0;
    }

    return Math.abs(hash);
  }

  function logError(moduleName, message) {
    if (window.console && window.console.error) {
      window.console.error('[cp_tpl.' + moduleName + '] ' + message);
    }
  }

})(window, document);

(function (window, document) {
  'use strict';

  var cp = window.cp_tpl = window.cp_tpl || {};

  cp.assets = cp.assets || {};

  cp.assets.logos = {
    skyeng: {
      white: 'https://static.tildacdn.com/tild3031-3839-4635-b439-333137366564/BrandSkyeng_ColorWhi.svg',
      black: 'https://static.tildacdn.com/tild6562-6135-4230-b362-343764373339/BrandSkyeng_ColorWhi.svg'
    },
    b2b: {
      white: 'https://static.tildacdn.com/tild3137-6236-4435-a230-353431346330/BrandSkyeng_B2B_Colo.svg',
      black: 'https://static.tildacdn.com/tild3865-3335-4639-a261-393362373763/BrandSkyeng_B2B_Colo.svg'
    },
    skysmart: {
      white: 'https://static.tildacdn.com/tild3333-3965-4136-b935-333366626635/BrandSkysmart_ColorW.svg',
      black: 'https://static.tildacdn.com/tild6531-6532-4164-a338-343737656535/BrandSkysmart_ColorW.svg'
    },
    skypro: {
      white: 'https://static.tildacdn.com/tild3932-6238-4637-b132-663533326237/786.svg',
      black: 'https://static.tildacdn.com/tild6162-6632-4336-b861-346265393365/786_1.svg'
    }
  };

  cp.hiddenFieldsState = cp.hiddenFieldsState || {
    values: {},
    utmMarksMap: {
      promoCode: 'promocode',
      promocode: 'promocode',
      promo: 'promocode',
      comment: 'comment',
      marketing_experiments: 'marketingExperiments',
      marketingExperiments: 'marketingExperiments'
    }
  };

  function ensureStyle(id, css) {
    if (document.getElementById(id)) return;

    var style = document.createElement('style');
    style.id = id;
    style.innerHTML = css;
    document.head.appendChild(style);
  }

  function onReady(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
    } else {
      callback();
    }
  }

  function toArray(value) {
    return Array.prototype.slice.call(value || []);
  }

  function hasValue(value) {
    return value != null && value !== '';
  }

  function cleanObject(object) {
    var result = {};

    Object.keys(object || {}).forEach(function (key) {
      var value = object[key];

      if (value === undefined || value === null) return;
      if (typeof value === 'string' && value.trim() === '') return;

      result[key] = value;
    });

    return result;
  }

  function getInputByName(box, name) {
    var inputs = box.querySelectorAll('input[name]');
    var result = null;

    toArray(inputs).some(function (input) {
      if (input.name === name) {
        result = input;
        return true;
      }

      return false;
    });

    return result;
  }

  function logError(moduleName, message) {
    if (window.console && window.console.error) {
      window.console.error('[cp_tpl.' + moduleName + '] ' + message);
    }
  }

  cp.logo = function (config) {
    config = config || {};

    var selector = config.selector;
    var brand = config.brand;
    var color = config.color || config.theme || 'white';
    var mode = config.mode || 'auto';
    var src = config.src;

    if (!selector) {
      logError('logo', 'selector is required');
      return;
    }

    if (!src) {
      if (!cp.assets.logos[brand] || !cp.assets.logos[brand][color]) {
        logError('logo', 'unknown logo: ' + brand + ' / ' + color);
        return;
      }

      src = cp.assets.logos[brand][color];
    }

    function applyLogo() {
      document.querySelectorAll(selector).forEach(function (element) {
        var image = null;

        if (mode === 'background') {
          element.style.backgroundImage = 'url("' + src + '")';
          return;
        }

        if (element.tagName === 'IMG') {
          image = element;
        } else {
          image = element.querySelector('img');
        }

        if (image && mode !== 'background') {
          image.setAttribute('src', src);
          image.setAttribute('data-original', src);
          return;
        }

        element.style.backgroundImage = 'url("' + src + '")';
      });
    }

    onReady(applyLogo);
  };

  function getHiddenFieldDomValue(fieldName) {
    var inputs = document.querySelectorAll('input[name]');
    var firstMatchedValue;
    var hasMatchedInput = false;

    toArray(inputs).some(function (input) {
      if (input.name !== fieldName) {
        return false;
      }

      if (!hasMatchedInput) {
        hasMatchedInput = true;
        firstMatchedValue = input.value;
      }

      if (hasValue(input.value)) {
        firstMatchedValue = input.value;
        return true;
      }

      return false;
    });

    return hasMatchedInput ? firstMatchedValue : undefined;
  }

  function getCurrentHiddenFieldsValues() {
    var result = Object.assign({}, cp.hiddenFieldsState.values || {});

    Object.keys(result).forEach(function (fieldName) {
      var domValue = getHiddenFieldDomValue(fieldName);

      if (domValue !== undefined) {
        result[fieldName] = domValue;
      }
    });

    return result;
  }

  cp.hiddenFields = function (fields, config) {
    fields = fields || {};
    config = config || {};

    var formSelector = config.formSelector || 'form';
    var boxSelector = config.boxSelector || '.t-form__inputsbox';
    var observe = config.observe !== false;
    var overwriteExisting = config.overwriteExisting === true || config.force === true;
    var observer = null;

    cp.hiddenFieldsState.values = Object.assign({}, cp.hiddenFieldsState.values, fields);

    if (config.utmMarksMap) {
      cp.hiddenFieldsState.utmMarksMap = Object.assign(
        {},
        cp.hiddenFieldsState.utmMarksMap,
        config.utmMarksMap
      );
    }

    function initInputValue(input, value) {
      if (overwriteExisting) {
        input.value = value;
        input.dataset.cpTplHiddenFieldsInited = '1';
        return;
      }

      if (input.dataset.cpTplHiddenFieldsInited === '1') {
        return;
      }

      if (!hasValue(input.value)) {
        input.value = value;
      }

      input.dataset.cpTplHiddenFieldsInited = '1';
    }

    function apply() {
      document.querySelectorAll(formSelector + ' ' + boxSelector).forEach(function (box) {
        Object.keys(fields).forEach(function (name) {
          var input = getInputByName(box, name);

          if (!input) {
            input = document.createElement('input');
            input.type = 'hidden';
            input.name = name;
            box.appendChild(input);
          }

          initInputValue(input, fields[name]);
        });
      });
    }

    onReady(function () {
      apply();

      if (!observe || !document.body) return;

      observer = new MutationObserver(apply);
      observer.observe(document.body, {
        subtree: true,
        childList: true
      });
    });

    return {
      apply: apply,
      destroy: function () {
        if (observer) observer.disconnect();
      }
    };
  };

  cp.hiddenFields.getValues = function () {
    return getCurrentHiddenFieldsValues();
  };

  var t396Wrapped = false;
  var t396Original = null;
  var t396Handlers = {
    before: [],
    after: []
  };

  function ensureT396Wrapper() {
    if (t396Wrapped) return;

    t396Wrapped = true;
    t396Original = window.t396_onSuccess;

    window.t396_onSuccess = function (formObject) {
      var callbackArguments = arguments;
      var form = formObject && formObject[0] ? formObject[0] : formObject;

      var formSubmission = {
        form: form,
        formObject: formObject,
        callbackArguments: callbackArguments
      };

      t396Handlers.before.forEach(function (handler) {
        handler.call(this, formSubmission);
      }, this);

      if (typeof t396Original === 'function') {
        t396Original.apply(this, callbackArguments);
      }

      t396Handlers.after.forEach(function (handler) {
        handler.call(this, formSubmission);
      }, this);
    };
  }

  cp.t396Success = function (handler, config) {
    config = config || {};

    if (typeof handler !== 'function') {
      logError('t396Success', 'handler should be a function');
      return;
    }

    ensureT396Wrapper();

    var stage = config.stage === 'after' ? 'after' : 'before';
    t396Handlers[stage].push(handler);
  };

  cp.t396Redirect = function (url, config) {
    config = config || {};

    if (!url) {
      logError('t396Redirect', 'url is required');
      return;
    }

    cp.t396Success(function () {
      var target = url;

      if (config.appendSearch !== false) {
        target += window.location.search || '';
      }

      window.location.href = target;
    }, {
      stage: config.stage || 'after'
    });
  };

  function normalizeParam(param) {
    if (param && typeof param === 'object' && 'value' in param) {
      return {
        value: param.value,
        type: param.type === 'hard' ? 'hard' : 'soft'
      };
    }

    return {
      value: param,
      type: 'soft'
    };
  }

  function applyParams(searchParams, parameters) {
    parameters = parameters || {};

    Object.keys(parameters).forEach(function (key) {
      var normalized = normalizeParam(parameters[key]);
      var value = normalized.value;
      var type = normalized.type;

      if (!hasValue(value)) return;

      if (type === 'hard') {
        searchParams.set(key, value);
        return;
      }

      if (!searchParams.has(key)) {
        searchParams.set(key, value);
      }
    });
  }

  function getHiddenFieldsForUtmMarks() {
    var result = {};
    var fields = getCurrentHiddenFieldsValues();
    var map = cp.hiddenFieldsState.utmMarksMap || {};

    Object.keys(fields).forEach(function (fieldName) {
      var paramName = map[fieldName];

      if (!paramName || !hasValue(fields[fieldName])) return;

      result[paramName] = fields[fieldName];
    });

    return result;
  }

  function updateURLParameters(parameters) {
    var url = new URL(window.location.href);

    applyParams(url.searchParams, parameters);

    window.history.replaceState(null, '', url.toString());
  }

  function buildUtmMarks(parameters, config) {
    config = config || {};

    var params = new URLSearchParams(window.location.search);
    var allParameters = {};

    Object.assign(
      allParameters,
      window.utmParameters || {},
      config.includeHiddenFields === false ? {} : getHiddenFieldsForUtmMarks(),
      parameters || {}
    );

    applyParams(params, allParameters);

    return params.toString();
  }

  cp.utm = function (config) {
    config = config || {};

    var parameters = config.parameters || config.utmParameters || {};
    var extraParams = config.extraParams || {};
    var mergedParams = {};

    Object.keys(parameters).forEach(function (key) {
      mergedParams[key] = parameters[key];
    });

    Object.keys(extraParams).forEach(function (key) {
      if (hasValue(extraParams[key])) {
        mergedParams[key] = extraParams[key];
      }
    });

    window.utmParameters = mergedParams;

    if (config.updateUrl !== false) {
      updateURLParameters(mergedParams);
    }

    if (config.exposeGlobals !== false) {
      window.buildUtmMarks = function (extra, buildConfig) {
        return buildUtmMarks(extra, buildConfig);
      };
    }

    return {
      parameters: mergedParams,
      buildUtmMarks: function (extra, buildConfig) {
        return buildUtmMarks(extra, buildConfig);
      }
    };
  };

  cp.utm.applyParams = applyParams;
  cp.utm.updateURLParameters = updateURLParameters;
  cp.utm.buildUtmMarks = buildUtmMarks;
  cp.utm.getHiddenFieldsForUtmMarks = getHiddenFieldsForUtmMarks;

  var marqueeItems = [];
  var marqueeResizeBound = false;
  var marqueeRafId = null;
  var marqueeViewportWidth = null;

  function getMarqueeViewportWidth() {
    return document.documentElement.clientWidth || window.innerWidth || 0;
  }

  function prepareMarqueeWrapper(wrapper, options) {
    if (!wrapper) return;

    wrapper.classList.add('cp-tpl-marquee');
    wrapper.classList.toggle('cp-tpl-marquee--reverse', options.reverse === true);
  }

  function buildMarquee(wrapper, options) {
    var track = wrapper.querySelector(':scope > div');

    if (!track) return;

    prepareMarqueeWrapper(wrapper, options);
    wrapper.classList.remove('is-ready');

    var originalItems = toArray(track.children).filter(function (item) {
      return !item.dataset.clone;
    });

    if (!originalItems.length) return;

    track.innerHTML = '';

    originalItems.forEach(function (item) {
      track.appendChild(item);
    });

    var viewportWidth = getMarqueeViewportWidth();
    var targetWidth = viewportWidth * options.minWidthFactor;
    var baseWidth = track.scrollWidth;

    // Hidden blocks have no measurable width; retry on the next rebuild.
    if (
      baseWidth <= 0 ||
      !Number.isFinite(targetWidth) ||
      targetWidth <= 0
    ) {
      return;
    }

    var maxPasses = 100;

    for (
      var pass = 0;
      baseWidth < targetWidth && pass < maxPasses;
      pass++
    ) {
      originalItems.forEach(function (item) {
        var clone = item.cloneNode(true);
        clone.dataset.clone = 'true';
        track.appendChild(clone);
      });

      var nextWidth = track.scrollWidth;

      if (nextWidth <= baseWidth) return;

      baseWidth = nextWidth;
    }

    if (baseWidth < targetWidth) return;

    toArray(track.children).forEach(function (item) {
      var clone = item.cloneNode(true);
      clone.dataset.clone = 'true';
      track.appendChild(clone);
    });

    var duration = baseWidth / options.speed;

    wrapper.style.setProperty('--marquee-distance', baseWidth + 'px');
    wrapper.style.setProperty('--marquee-duration', duration + 's');
    wrapper.classList.add('is-ready');
  }

  function rebuildAllMarquees() {
    marqueeItems.forEach(function (item) {
      document.querySelectorAll(item.selector).forEach(function (wrapper) {
        buildMarquee(wrapper, item);
      });
    });
  }

  function bindMarqueeResize() {
    if (marqueeResizeBound) return;

    marqueeResizeBound = true;
    marqueeViewportWidth = getMarqueeViewportWidth();

    window.addEventListener('resize', function () {
      var nextViewportWidth = getMarqueeViewportWidth();

      // iOS Safari fires resize while its browser chrome expands/collapses
      // during a vertical scroll. Ignore it unless the layout width changed.
      if (nextViewportWidth === marqueeViewportWidth) {
        return;
      }

      marqueeViewportWidth = nextViewportWidth;
      cancelAnimationFrame(marqueeRafId);

      marqueeRafId = requestAnimationFrame(function () {
        rebuildAllMarquees();
        marqueeRafId = null;
      });
    });
  }

  cp.marquee = function (config) {
    if (typeof config === 'string') {
      config = {
        selector: config
      };
    }

    config = config || {};

    var options = {
      selector: config.selector || '.marquee--infinite',
      speed: config.speed || 90,
      minWidthFactor: config.minWidthFactor || 1.5,
      reverse: config.reverse === true
    };

    marqueeItems.push(options);

    ensureStyle('cp_tpl_marquee_style', [
      '.cp-tpl-marquee {',
      '  overflow: hidden;',
      '  width: 100%;',
      '}',
      '.cp-tpl-marquee > div {',
      '  display: flex;',
      '  width: max-content;',
      '  will-change: transform;',
      '}',
      '.cp-tpl-marquee > div > * {',
      '  flex: 0 0 auto;',
      '}',
      '.cp-tpl-marquee.is-ready > div {',
      '  animation: marqueeInfinite var(--marquee-duration) linear infinite;',
      '}',
      '.cp-tpl-marquee.cp-tpl-marquee--reverse.is-ready > div {',
      '  animation-direction: reverse;',
      '}',
      '@keyframes marqueeInfinite {',
      '  from { transform: translateX(0); }',
      '  to { transform: translateX(calc(-1 * var(--marquee-distance))); }',
      '}'
    ].join('\n'));

    function initOne(wrapper) {
      buildMarquee(wrapper, options);
    }

    function init() {
      document.querySelectorAll(options.selector).forEach(initOne);
    }

    onReady(init);
    window.addEventListener('load', init);
    bindMarqueeResize();
  };

  cp.media = function (config) {
    config = config || {};

    var containerSelector = config.containerSelector || '[class*="videos"]';
    var videoSelector = config.videoSelector || 'video';
    var pauseOthers = config.pauseOthers !== false;

    var iconPause = config.iconPause || 'https://static.tildacdn.com/tild3037-3633-4638-b235-663366366562/Group_2087330239_1.svg';
    var iconPlay = config.iconPlay || 'https://static.tildacdn.com/tild6564-3361-4862-a538-306563626333/Group_2087330239_2.svg';

    ensureStyle('cp_tpl_media_style', [
      '.tn-atom__video-play-icon circle {',
      '  fill: #0000007d !important;',
      '}',
      '.uc-audio-timer {',
      '  position: absolute;',
      '  top: 50%;',
      '  left: 50%;',
      '  transform: translate(-50%, -50%);',
      '  color: #fff;',
      '  font-size: 18px;',
      "  font-family: 'StratosSkyeng';",
      '  z-index: 2;',
      '  pointer-events: none;',
      '  width: 100%;',
      '  text-align: center;',
      '}',
      '.uc-audio-progress {',
      '  background: linear-gradient(180deg, rgba(255, 107, 191, 0.80) 0%, rgba(255, 158, 0, 0.80) 100%);',
      '  background-size: 0% 100%;',
      '  background-repeat: no-repeat;',
      '  transition: background-size 0.2s linear;',
      '}',
      '.bg_blur {',
      '  backdrop-filter: blur(2px);',
      '}',
      '.video-playpause {',
      '  position: absolute;',
      '  bottom: 12px;',
      '  left: 50%;',
      '  transform: translateX(-50%);',
      '  width: 56px;',
      '  height: 56px;',
      '  background: no-repeat center / contain;',
      '  opacity: 0;',
      '  transition: opacity 0.2s ease;',
      '  pointer-events: none;',
      '  z-index: 3;',
      '}',
      '.uc-has-video:hover .video-playpause {',
      '  opacity: 1;',
      '}'
    ].join('\n'));

    function formatTime(seconds) {
      if (isNaN(seconds)) return '00:00';

      var minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
      var restSeconds = Math.floor(seconds % 60).toString().padStart(2, '0');

      return minutes + ':' + restSeconds;
    }

    function initVideo(video) {
      if (video.dataset.cpTplMediaInited) return;

      video.dataset.cpTplMediaInited = '1';

      var source = video.querySelector('source');
      var src = source ? source.getAttribute('src') || '' : video.getAttribute('src') || '';
      var isAudioLike = /\.m4a($|\?)/.test(src) || /\.mp3($|\?)/.test(src);

      var wrapper = video.parentElement;

      if (!wrapper) return;

      wrapper.style.position = 'relative';
      wrapper.classList.add('uc-has-video');

      if (isAudioLike) {
        video.classList.add('bg_blur');

        var timerElement = document.createElement('div');
        timerElement.className = 'uc-audio-timer';
        wrapper.appendChild(timerElement);

        video.classList.add('uc-audio-progress');

        video.addEventListener('timeupdate', function () {
          var percent = video.duration ? (video.currentTime / video.duration) * 100 : 0;

          video.style.backgroundSize = percent + '% 100%';
          timerElement.textContent = formatTime(video.currentTime) + ' / ' + formatTime(video.duration);
        });
      }

      var iconElement = document.createElement('div');
      iconElement.className = 'video-playpause';
      wrapper.appendChild(iconElement);

      function updateIcon() {
        iconElement.style.backgroundImage = 'url(' + (video.paused ? iconPlay : iconPause) + ')';
      }

      updateIcon();

      video.addEventListener('play', function () {
        if (pauseOthers) {
          document.querySelectorAll(containerSelector + ' ' + videoSelector).forEach(function (otherVideo) {
            if (otherVideo !== video && !otherVideo.paused) {
              otherVideo.pause();
            }
          });
        }

        updateIcon();
      });

      video.addEventListener('pause', updateIcon);

      video.addEventListener('click', function () {
        if (video.paused) {
          video.play();
        } else {
          video.pause();
        }
      });
    }

    function initContainer(container) {
      if (container.dataset.cpTplMediaContainerInited) return;

      container.dataset.cpTplMediaContainerInited = '1';

      container.querySelectorAll(videoSelector).forEach(initVideo);

      var observer = new MutationObserver(function (mutations) {
        mutations.forEach(function (mutation) {
          mutation.addedNodes.forEach(function (node) {
            if (node.nodeName === 'VIDEO') {
              initVideo(node);
            } else if (node.querySelectorAll) {
              node.querySelectorAll(videoSelector).forEach(initVideo);
            }
          });
        });
      });

      observer.observe(container, {
        childList: true,
        subtree: true
      });
    }

    onReady(function () {
      document.querySelectorAll(containerSelector).forEach(initContainer);
    });
  };

  cp.scrollIndicator = function (config) {
    config = config || {};

    ensureStyle('cp_tpl_scroll_indicator_style', [
      '.scroll-indicator {',
      '  display: flex;',
      '  justify-content: center;',
      '  gap: 8px;',
      '}',
      '.dot {',
      '  width: 8px;',
      '  height: 8px;',
      '  background-color: rgba(2, 33, 43, 0.3);',
      '  border-radius: 50%;',
      '  transition: background-color 0.3s;',
      '}',
      '.dot.active {',
      '  background-color: rgba(2, 33, 43, 1);',
      '}',
      '.cp-scroll-cards .tn-molecule,',
      '.add_mob_scroll_indicator .tn-molecule {',
      '  scrollbar-width: none;',
      '}'
    ].join('\n'));

    var items = Array.isArray(config.items) ? config.items : [config];

    function shouldStartInMiddle(
      rootElement,
      scrollElement,
      dotsContainer,
      itemConfig
    ) {
      if (itemConfig.start === 'middle') return true;
      if (itemConfig.start === false || itemConfig.start === 'start') return false;

      var middleSelector =
        itemConfig.middleSelector ||
        '.--scroll-mid, .is-scroll-mid, [data-scroll-start="middle"]';

      return Boolean(
        rootElement &&
          rootElement.matches &&
          rootElement.matches(middleSelector) ||
        scrollElement &&
          scrollElement.matches &&
          scrollElement.matches(middleSelector) ||
        dotsContainer &&
          dotsContainer.matches &&
          dotsContainer.matches(middleSelector)
      );
    }

    function initPair(rootElement, scrollElement, dots, itemConfig) {
      if (!scrollElement || !dots || !dots.length) return;

      var registryTarget = rootElement || scrollElement;

      if (registryTarget.dataset.cpTplScrollIndicatorInited) return;

      registryTarget.dataset.cpTplScrollIndicatorInited = '1';

      var dotsContainer = dots[0] ? dots[0].parentElement : null;

      function applyDefaultStyles() {
        if (itemConfig.applyStyles === false) return;

        if (itemConfig.hideScrollbar !== false) {
          scrollElement.style.scrollbarWidth = 'none';
          scrollElement.style.msOverflowStyle = 'none';
        }

        if (dotsContainer && itemConfig.styleDots !== false) {
          dotsContainer.style.display = itemConfig.dotsDisplay || 'flex';
          dotsContainer.style.justifyContent =
            itemConfig.dotsJustify || 'center';
          dotsContainer.style.gap = itemConfig.dotsGap || '8px';
        }
      }

      function updateDots() {
        var scrollLeft = scrollElement.scrollLeft;
        var maxScrollLeft =
          scrollElement.scrollWidth - scrollElement.clientWidth;
        var sectionCount = dots.length;

        if (sectionCount <= 1 || maxScrollLeft <= 0) {
          dots.forEach(function (dot, index) {
            dot.classList.toggle('active', index === 0);
          });

          return;
        }

        var sectionWidth = maxScrollLeft / (sectionCount - 1);
        var activeIndex = Math.round(scrollLeft / sectionWidth);

        dots.forEach(function (dot, index) {
          dot.classList.toggle('active', index === activeIndex);
        });
      }

      function scrollToMiddle() {
        var maxScrollLeft =
          scrollElement.scrollWidth - scrollElement.clientWidth;

        scrollElement.scrollLeft = maxScrollLeft / 2;
        updateDots();
      }

      applyDefaultStyles();
      scrollElement.addEventListener('scroll', updateDots);
      updateDots();

      if (
        shouldStartInMiddle(
          rootElement,
          scrollElement,
          dotsContainer,
          itemConfig
        )
      ) {
        requestAnimationFrame(scrollToMiddle);
        setTimeout(scrollToMiddle, 300);
      }
    }

    function initByItem(itemConfig) {
      itemConfig = itemConfig || {};

      var rootSelector =
        itemConfig.rootSelector ||
        itemConfig.blockSelector ||
        '.uc-scroll-block';

      var scrollSelector =
        itemConfig.scrollSelector ||
        itemConfig.cardsSelector ||
        '.cp-scroll-cards .tn-molecule, .add_mob_scroll_indicator .tn-molecule';

      var dotsSelector =
        itemConfig.dotsSelector || '.scroll-indicator .dot';

      var directMode =
        itemConfig.direct === true ||
        itemConfig.rootSelector === null ||
        itemConfig.blockSelector === null;

      if (directMode) {
        initPair(
          null,
          document.querySelector(scrollSelector),
          document.querySelectorAll(dotsSelector),
          itemConfig
        );

        return;
      }

      document.querySelectorAll(rootSelector).forEach(function (rootElement) {
        initPair(
          rootElement,
          rootElement.querySelector(scrollSelector),
          rootElement.querySelectorAll(dotsSelector),
          itemConfig
        );
      });
    }

    function init() {
      items.forEach(initByItem);
    }

    onReady(init);
    window.addEventListener('load', init);
  };

  cp.spacer = function (config) {
    config = config || {};

    var allrecordsSelector = config.allrecordsSelector || '#allrecords';
    var className = config.className || config.class || 'empty_spacer';
    var spacerSelector = config.spacerSelector || '.' + className.split(/\s+/)[0];
    var bgColor = config.bgColor || config.backgroundColor || '';
    var safetyGap = typeof config.safetyGap === 'number' ? config.safetyGap : 0;
    var callerScript = document.currentScript;
    var rafId = null;

    ensureStyle('cp_tpl_spacer_style', [
      '.empty_spacer {',
      '  height: 0;',
      '  transition: height 80ms ease-out;',
      '  will-change: height;',
      '}'
    ].join('\n'));

    function getCallerBlock(allrecords) {
      if (!callerScript || !allrecords.contains(callerScript)) return null;

      var element = callerScript;

      while (element.parentNode && element.parentNode !== allrecords) {
        element = element.parentNode;
      }

      return element.parentNode === allrecords ? element : null;
    }

    function getElements() {
      var allrecords = document.querySelector(allrecordsSelector);
      if (!allrecords) return {};

      var spacer = allrecords.querySelector(spacerSelector);

      if (!spacer && config.create !== false) {
        spacer = document.createElement('div');
        spacer.className = className.indexOf('empty_spacer') === -1
          ? 'empty_spacer ' + className
          : className;

        var callerBlock = getCallerBlock(allrecords);

        if (callerBlock) {
          allrecords.insertBefore(spacer, callerBlock.nextSibling);
        } else {
          allrecords.appendChild(spacer);
        }
      }

      if (spacer && bgColor) {
        spacer.style.backgroundColor = bgColor;
      }

      return {
        allrecords: allrecords,
        spacer: spacer
      };
    }

    function fitSpacer() {
      var elements = getElements();
      var allrecords = elements.allrecords;
      var spacer = elements.spacer;

      if (!allrecords || !spacer) return;

      var viewportHeight = document.documentElement.clientHeight;
      var spacerHeight = spacer.getBoundingClientRect().height;
      var allrecordsHeight = allrecords.getBoundingClientRect().height;
      var contentWithoutSpacer = allrecordsHeight - spacerHeight;

      var nextHeight = viewportHeight - contentWithoutSpacer - safetyGap;
      nextHeight = Math.max(0, Math.floor(nextHeight));

      spacer.style.height = nextHeight + 'px';

      requestAnimationFrame(function () {
        var pageHeight = Math.max(
          document.documentElement.scrollHeight,
          document.body.scrollHeight
        );

        var overflow = pageHeight - viewportHeight;

        if (overflow > 0 && nextHeight > 0) {
          var correctedHeight = Math.max(0, nextHeight - Math.ceil(overflow) - 1);
          spacer.style.height = correctedHeight + 'px';
        }
      });
    }

    function scheduleFit() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(fitSpacer);
    }

    function fitNowAndAfterAnimation() {
      scheduleFit();
      setTimeout(scheduleFit, 80);
      setTimeout(scheduleFit, 250);
    }

    function init() {
      var elements = getElements();
      var allrecords = elements.allrecords;
      var spacer = elements.spacer;

      if (!allrecords || !spacer) return;

      var mutationObserver = new MutationObserver(function (mutations) {
        var onlySpacerChanged = mutations.every(function (mutation) {
          return mutation.target === spacer;
        });

        if (onlySpacerChanged) return;

        fitNowAndAfterAnimation();
      });

      mutationObserver.observe(allrecords, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'style', 'hidden', 'aria-hidden']
      });

      if ('ResizeObserver' in window) {
        var resizeObserver = new ResizeObserver(function () {
          scheduleFit();
        });

        toArray(allrecords.children).forEach(function (element) {
          if (element !== spacer) {
            resizeObserver.observe(element);
          }
        });
      }

      window.addEventListener('resize', fitNowAndAfterAnimation);
      window.addEventListener('orientationchange', fitNowAndAfterAnimation);
      window.addEventListener('load', fitNowAndAfterAnimation);
      window.addEventListener('tilda-content-changed', fitNowAndAfterAnimation);

      window.fitTildaSpacer = fitNowAndAfterAnimation;

      fitNowAndAfterAnimation();
    }

    onReady(init);

    return {
      fit: fitNowAndAfterAnimation
    };
  };

  cp.switchBlocks = function (config) {
    config = config || {};

    var blockSelector = config.blockSelector || '[class*="uc-vitrina"]';
    var triggerSelector = config.triggerSelector || '[class*="trigger"]:not([class*="mob_trigger"])';
    var mobileTriggerSelector = config.mobileTriggerSelector || '[class*="mob_trigger"]';

    var blockActiveClass = config.blockActiveClass || 'vitrina-active';
    var triggerActiveClass = config.triggerActiveClass || 'trigger-active';
    var initialIndex = config.initialIndex || 0;

    if (config.injectCss !== false) {
      ensureStyle('cp_tpl_switch_blocks_style', [
        blockSelector + ' {',
        '  display: none;',
        '}',
        triggerSelector + ',',
        mobileTriggerSelector + ' {',
        '  cursor: pointer;',
        '}',
        '.' + triggerActiveClass + ' > div {',
        '  background: linear-gradient(88.29deg, #A93EDC 3.43%, #00C1FF 99.63%);',
        '  -webkit-background-clip: text;',
        '  -webkit-text-fill-color: transparent;',
        '  background-clip: text;',
        '  color: transparent;',
        '}',
        '.' + triggerActiveClass + ' {',
        '  border-bottom: 2px solid transparent;',
        '  border-image: linear-gradient(88.29deg, #A93EDC 3.43%, #00C1FF 99.63%);',
        '  border-image-slice: 1;',
        '}',
        '.' + blockActiveClass + ' {',
        '  display: block;',
        '}'
      ].join('\n'));
    }

    var activateCurrent = null;

    function init() {
      var triggers = document.querySelectorAll(triggerSelector);
      var mobileTriggers = document.querySelectorAll(mobileTriggerSelector);
      var blocks = document.querySelectorAll(blockSelector);

      if (!blocks.length) return;

      function activate(index) {
        if (!blocks[index]) return;

        blocks.forEach(function (block) {
          block.classList.remove(blockActiveClass);
        });

        triggers.forEach(function (trigger) {
          trigger.classList.remove(triggerActiveClass);
        });

        mobileTriggers.forEach(function (trigger) {
          trigger.classList.remove(triggerActiveClass);
        });

        blocks[index].classList.add(blockActiveClass);

        if (triggers[index]) {
          triggers[index].classList.add(triggerActiveClass);
        }

        mobileTriggers.forEach(function (trigger, fallbackIndex) {
          var match = trigger.className.match(/mob_trigger(\d+)/);
          var triggerIndex = match ? parseInt(match[1], 10) - 1 : fallbackIndex;

          if (triggerIndex === index) {
            trigger.classList.add(triggerActiveClass);
          }
        });

        window.dispatchEvent(new CustomEvent('tilda-content-changed', {
          detail: {
            source: 'cp_tpl.switchBlocks',
            index: index
          }
        }));

        if (typeof config.onChange === 'function') {
          config.onChange(index, {
            block: blocks[index],
            trigger: triggers[index]
          });
        }
      }

      triggers.forEach(function (trigger, index) {
        if (trigger.dataset.cpTplSwitchInited) return;

        trigger.dataset.cpTplSwitchInited = '1';
        trigger.addEventListener('click', function () {
          activate(index);
        });
      });

      mobileTriggers.forEach(function (trigger, fallbackIndex) {
        if (trigger.dataset.cpTplSwitchInited) return;

        trigger.dataset.cpTplSwitchInited = '1';

        var match = trigger.className.match(/mob_trigger(\d+)/);
        var index = match ? parseInt(match[1], 10) - 1 : fallbackIndex;

        trigger.addEventListener('click', function () {
          activate(index);
        });
      });

      activateCurrent = activate;
      activate(initialIndex);
    }

    onReady(init);

    return {
      activate: function (index) {
        if (typeof activateCurrent === 'function') {
          activateCurrent(index);
        }
      }
    };
  };

  cp.copy = function (config) {
    config = config || {};

    var selector = config.selector || '.copy-promocode';
    var text = config.text || '';
    var alertId = config.alertId || 'promo-alert';
    var alertText = config.alertText || 'Скопировано в буфер';
    var hideDelay = config.hideDelay || 1000;

    ensureStyle('cp_tpl_copy_style', [
      '.promo-alert {',
      '  position: absolute;',
      '  background: #000;',
      '  color: #fff;',
      '  padding: 8px 14px;',
      '  border-radius: 6px;',
      '  opacity: 0;',
      '  transition: opacity 0.3s;',
      '  pointer-events: none;',
      '  font-size: 14px;',
      '  z-index: 100000000 !important;',
      '  width: max-content;',
      '  white-space: nowrap;',
      '}'
    ].join('\n'));

    function getAlert() {
      var alert = document.getElementById(alertId);

      if (!alert) {
        alert = document.createElement('div');
        alert.id = alertId;
        alert.className = 'promo-alert';
        alert.textContent = alertText;
        document.body.appendChild(alert);
      }

      return alert;
    }

    function getTextToCopy(element) {
      if (typeof text === 'function') {
        return text(element);
      }

      if (text) {
        return text;
      }

      return element.getAttribute('data-copy') || element.textContent.trim();
    }

    function fallbackCopy(value) {
      var textarea = document.createElement('textarea');

      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';

      document.body.appendChild(textarea);
      textarea.select();

      try {
        document.execCommand('copy');
      } catch (error) {}

      document.body.removeChild(textarea);
    }

    function copyText(value) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(value).catch(function () {
          fallbackCopy(value);
        });
      }

      fallbackCopy(value);

      return Promise.resolve();
    }

    function showAlert(element) {
      var alert = getAlert();
      var rect = element.getBoundingClientRect();
      var alertHeight = alert.offsetHeight || 30;

      alert.textContent = alertText;
      alert.style.left = rect.left + rect.width / 2 + 'px';
      alert.style.top = window.scrollY + rect.top - alertHeight - 8 + 'px';
      alert.style.transform = 'translateX(-50%)';
      alert.style.opacity = '1';

      clearTimeout(alert.hideTimeout);

      alert.hideTimeout = setTimeout(function () {
        alert.style.opacity = '0';
      }, hideDelay);
    }

    function init() {
      document.querySelectorAll(selector).forEach(function (element) {
        if (element.dataset.cpTplCopyInited) return;

        element.dataset.cpTplCopyInited = '1';

        element.addEventListener('click', function () {
          var value = getTextToCopy(element);

          copyText(value).then(function () {
            showAlert(element);
          });
        });
      });
    }

    onReady(init);
  };

})(window, document);

(function (window, document) {
  'use strict';

  var cp = window.cp_tpl = window.cp_tpl || {};

  cp.viewport = function (config) {
    config = config || {};

    var min = config.min || 640;
    var max = config.max || 1200;
    var width = config.width || 1400;
    var useScreenWidth = config.useScreenWidth !== false;

    var currentWidth = useScreenWidth ? window.screen.width : window.innerWidth;

    if (currentWidth >= min && currentWidth < max) {
      var viewportMeta = document.querySelector('meta[name="viewport"]');

      if (!viewportMeta) {
        viewportMeta = document.createElement('meta');
        viewportMeta.setAttribute('name', 'viewport');
        document.head.appendChild(viewportMeta);
      }

      viewportMeta.setAttribute('content', 'width=' + width);
    }
  };

})(window, document);

(function (window, document) {
  'use strict';

  var cp = window.cp_tpl = window.cp_tpl || {};

  cp.loadScript = function (config) {
    if (typeof config === 'string') {
      config = { src: config };
    }

    config = config || {};

    var src = config.src;
    var id = config.id;
    var cacheBust = config.cacheBust || false;

    if (!src) return;

    if (id && document.getElementById(id)) {
      return;
    }

    var script = document.createElement('script');

    if (id) {
      script.id = id;
    }

    script.src = src + (cacheBust ? (src.indexOf('?') === -1 ? '?' : '&') + Date.now() : '');
    script.async = config.async !== false;

    document.head.appendChild(script);

    return script;
  };

  cp.widgets = function (config) {
    config = config || {};

    return cp.loadScript({
      id: config.id || 'cp_tpl_widgets_loader',
      src: config.src || 'https://widgets-host.skyeng.ru/loader.js',
      cacheBust: config.cacheBust !== false,
      async: config.async
    });
  };

})(window, document);

(function (window, document) {
  'use strict';

  var cp = window.cp_tpl = window.cp_tpl || {};
  cp.forms = cp.forms || {};

  cp.forms.selectAll = function (config) {
    config = config || {};

    var formSelector = config.formSelector || [
      'form.js-form-proccess',
      'form.t-form',
      'form[data-formactiontype]',
      'form'
    ].join(',');

    var inputsBoxSelector = config.inputsBoxSelector || '.t-form__inputsbox';
    var quietTime = typeof config.quietTime === 'number' ? config.quietTime : 3000;
    var maxWait = typeof config.maxWait === 'number' ? config.maxWait : 15000;
    var globalName = config.globalName || 'selectedFormIds';
    var waitForStableDom = config.waitForStableDom !== false;

    var observer = null;
    var quietTimer = null;
    var maxTimer = null;
    var isFinished = false;
    var knownForms = [];

    window[globalName] = Array.isArray(window[globalName]) ? window[globalName] : [];

    function getForms() {
      return Array.from(document.querySelectorAll(formSelector)).filter(function (form) {
        return form.querySelector(inputsBoxSelector);
      });
    }

    function generateUniqueFormId(index, usedIds) {
      var counter = index + 1;
      var newId = 'cp-auto-form-' + counter;

      while (document.getElementById(newId) || usedIds.has(newId)) {
        counter++;
        newId = 'cp-auto-form-' + counter;
      }

      return newId;
    }

    function syncSelectedFormIds() {
      var forms = getForms();
      var usedIds = new Set();

      window[globalName].length = 0;

      forms.forEach(function (form, index) {
        if (!form.id || usedIds.has(form.id)) {
          form.id = generateUniqueFormId(index, usedIds);
        }

        usedIds.add(form.id);
        window[globalName].push(form.id);
      });

      return window[globalName];
    }

    function finish(reason) {
      if (isFinished) return;

      var formIds = syncSelectedFormIds();

      if (!formIds.length && reason !== 'достигнут MAX_WAIT') {
        return;
      }

      isFinished = true;

      if (observer) observer.disconnect();
      clearTimeout(quietTimer);
      clearTimeout(maxTimer);

      if (!formIds.length) {
        console.warn('[cp_tpl.forms.selectAll] Формы не найдены.', reason);
        return;
      }

      console.log('[cp_tpl.forms.selectAll] Найдено форм:', formIds.length, reason);
      console.log('[cp_tpl.forms.selectAll] IDs:', formIds);

      if (typeof config.onReady === 'function') {
        config.onReady(formIds);
      }

      return formIds;
    }

    function scheduleFinish() {
      clearTimeout(quietTimer);

      if (!waitForStableDom || quietTime <= 0) {
        finish('формы найдены');
        return;
      }

      quietTimer = setTimeout(function () {
        finish('набор форм стабилизировался');
      }, quietTime);
    }

    function rememberNewForms(forms) {
      var hasNewForms = false;

      forms.forEach(function (form) {
        if (knownForms.indexOf(form) !== -1) return;

        knownForms.push(form);
        hasNewForms = true;
      });

      return hasNewForms;
    }

    function scanForms() {
      if (isFinished) return;

      var forms = getForms();

      if (!forms.length) return;

      if (!rememberNewForms(forms)) {
        return;
      }

      scheduleFinish();
    }

    function nodeMayContainForm(node) {
      if (!node || node.nodeType !== 1) return false;

      if (node.matches && node.matches(formSelector)) {
        return true;
      }

      if (node.matches && node.matches(inputsBoxSelector)) {
        return true;
      }

      if (node.querySelector) {
        if (node.querySelector(formSelector)) {
          return true;
        }

        if (node.querySelector(inputsBoxSelector)) {
          return true;
        }
      }

      return false;
    }

    function mutationsMayContainForm(mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var mutation = mutations[i];

        for (var j = 0; j < mutation.addedNodes.length; j++) {
          if (nodeMayContainForm(mutation.addedNodes[j])) {
            return true;
          }
        }
      }

      return false;
    }

    observer = new MutationObserver(function (mutations) {
      if (!mutationsMayContainForm(mutations)) {
        return;
      }

      scanForms();
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });

    document.addEventListener('DOMContentLoaded', scanForms);
    window.addEventListener('load', scanForms);

    maxTimer = setTimeout(function () {
      finish('достигнут MAX_WAIT');
    }, maxWait);

    scanForms();

    return {
      getFormIds: function () {
        return window[globalName];
      },
      scan: scanForms,
      finish: finish
    };
  };

})(window, document);


(function (window, document) {
  'use strict';

  var cp = window.cp_tpl = window.cp_tpl || {};
  cp.forms = cp.forms || {};

  function toArray(value) {
    if (!value) return [];

    if (Array.isArray(value)) {
      return value;
    }

    if (typeof value === 'string') {
      return value.split(',').map(function (item) {
        return item.trim();
      }).filter(Boolean);
    }

    if (value.length && typeof value !== 'function' && !value.nodeType) {
      return Array.prototype.slice.call(value);
    }

    return [value];
  }

  function unique(values) {
    var seen = {};
    var result = [];

    values.forEach(function (value) {
      if (!value || seen[value]) return;

      seen[value] = true;
      result.push(value);
    });

    return result;
  }

  function getElementFromString(value) {
    var trimmed = String(value || '').trim();

    if (!trimmed) return null;

    if (trimmed.charAt(0) !== '#' && trimmed.charAt(0) !== '.' && trimmed.indexOf('[') === -1) {
      var byId = document.getElementById(trimmed);

      if (byId) return byId;
    }

    try {
      return document.querySelector(trimmed.charAt(0) === '#' || trimmed.charAt(0) === '.' || trimmed.indexOf('[') !== -1
        ? trimmed
        : '#' + trimmed
      );
    } catch (error) {
      return null;
    }
  }

  function getClosestRecord(element) {
    var current = element;

    while (current && current !== document) {
      if (current.id && /^rec\d+/.test(current.id)) {
        return current;
      }

      current = current.parentNode;
    }

    return null;
  }

  function getRecordSelectorFromItem(item) {
    if (!item) return '';

    if (typeof item === 'string') {
      var trimmed = item.trim();

      if (/^#?rec\d+/.test(trimmed)) {
        return trimmed.charAt(0) === '#' ? trimmed : '#' + trimmed;
      }

      var elementFromString = getElementFromString(trimmed);

      if (!elementFromString) return '';

      return getRecordSelectorFromItem(elementFromString);
    }

    if (item.nodeType === 1) {
      if (item.id && /^rec\d+/.test(item.id)) {
        return '#' + item.id;
      }

      var recordElement = getClosestRecord(item);

      if (recordElement && recordElement.id) {
        return '#' + recordElement.id;
      }
    }

    return '';
  }

  function waitForPageDataShare(config) {
    config = config || {};

    var timeout = typeof config.timeout === 'number' ? config.timeout : 10000;
    var interval = typeof config.interval === 'number' ? config.interval : 250;
    var startedAt = Date.now();

    return new Promise(function (resolve, reject) {
      function check() {
        if (
          window.skyengTildaPageDataShare &&
          typeof window.skyengTildaPageDataShare.getData === 'function'
        ) {
          resolve(window.skyengTildaPageDataShare);
          return;
        }

        if (Date.now() - startedAt >= timeout) {
          reject(new Error('window.skyengTildaPageDataShare.getData не найден'));
          return;
        }

        setTimeout(check, interval);
      }

      check();
    });
  }

  function initCustomerIntegration(config) {
    config = config || {};

    if (config.initIntegration === false) {
      return;
    }

    if (
      window.skyengTildaCustomerIntegration &&
      typeof window.skyengTildaCustomerIntegration.init === 'function'
    ) {
      window.skyengTildaCustomerIntegration.init();
    }
  }

  function applyFieldsMap(pageDataShare, config) {
    config = config || {};

    if (!config.fieldsMap) {
      return;
    }

    if (config.mergeFieldsMap === false) {
      pageDataShare.fieldsMap = config.fieldsMap;
      return;
    }

    pageDataShare.fieldsMap = Object.assign(
      {},
      pageDataShare.fieldsMap || {},
      config.fieldsMap
    );
  }

  function normalizeConfig(formIdsOrConfig, config) {
    if (
      formIdsOrConfig &&
      typeof formIdsOrConfig === 'object' &&
      !Array.isArray(formIdsOrConfig) &&
      !formIdsOrConfig.nodeType
    ) {
      config = formIdsOrConfig;
      formIdsOrConfig = config.formIds || config.forms || config.ids || config.items;
    }

    config = config || {};

    return {
      formIds: formIdsOrConfig,
      config: config
    };
  }

  cp.forms.fillData = function (formIdsOrConfig, config) {
    var normalized = normalizeConfig(formIdsOrConfig, config);
    var options = normalized.config;
    var globalName = options.globalName || 'selectedFormIds';

    var items = toArray(normalized.formIds);

    if (!items.length && Array.isArray(window[globalName])) {
      items = window[globalName].slice();
    }

    var recordSelectors = unique(items.map(getRecordSelectorFromItem).filter(Boolean));

    if (!recordSelectors.length) {
      console.warn('[cp_tpl.forms.fillData] Не удалось найти zero-block records для форм.', {
        formIds: items
      });

      return Promise.resolve([]);
    }

    return waitForPageDataShare(options)
      .then(function (pageDataShare) {
        initCustomerIntegration(options);
        applyFieldsMap(pageDataShare, options);

        recordSelectors.forEach(function (recordSelector) {
          pageDataShare.getData(recordSelector);
        });

        if (options.debug === true) {
          console.log('[cp_tpl.forms.fillData] getData вызван для records:', recordSelectors);
        }

        if (typeof options.onReady === 'function') {
          options.onReady(recordSelectors);
        }

        return recordSelectors;
      })
      .catch(function (error) {
        console.error('[cp_tpl.forms.fillData]', error);

        if (typeof options.onError === 'function') {
          options.onError(error, {
            formIds: items,
            recordSelectors: recordSelectors
          });
        }

        return recordSelectors;
      });
  };

})(window, document);

(function (window, document) {
  'use strict';

  var cp = window.cp_tpl = window.cp_tpl || {};
  cp.forms = cp.forms || {};

  function insertHiddenInput(form, inputName, inputValue) {
    if (!form) return;

    var inputsBoxElement = form.querySelector('.t-form__inputsbox');

    if (!inputsBoxElement) {
      console.error('[cp_tpl.forms.televox] Inputs box в форме не найден:', form.id);
      return;
    }

    var existingField = form.querySelector('input[name="' + inputName + '"]');

    if (existingField) {
      return existingField;
    }

    var hiddenField = document.createElement('input');
    hiddenField.type = 'hidden';
    hiddenField.name = inputName;
    hiddenField.tabIndex = '-1';
    hiddenField.value = inputValue == null ? '' : inputValue;

    inputsBoxElement.appendChild(hiddenField);

    return hiddenField;
  }

  function getTimezoneOffsetString() {
    var regexpResult = new Date().toString().match(/([-+][0-9]+)\s/);
    var untrimmedTimezone = regexpResult && regexpResult[0];

    return typeof untrimmedTimezone === 'string' ? untrimmedTimezone.trim() : '';
  }

  cp.forms.televox = function (config) {
    config = config || {};

    var importGroup = config.importGroup || '';
    var globalName = config.globalName || 'selectedFormIds';

    var fields = config.fields || [
      'subscription_attributes_utmMarks',
      'customer_attributes_offset',
      'subscription_attributes_location',
      'subscription_attributes_televoxIntegration',
      'subscription_attributes_televoxImportGroup'
    ];

    if (config.rules) {
      fields.push('subscription_attributes_rules');
    }

    function getFormsByIds(formIds) {
      return (formIds || [])
        .map(function (id) {
          return document.getElementById(id);
        })
        .filter(Boolean);
    }

    function updateFormData(form) {
      try {
        var offsetField = form.querySelector('input[name="customer_attributes_offset"]');
        if (offsetField) {
          offsetField.value = getTimezoneOffsetString();
        }

        var utmMarksField = form.querySelector('input[name="subscription_attributes_utmMarks"]');
        if (utmMarksField) {
          if (typeof window.buildUtmMarks === 'function') {
            utmMarksField.value = window.buildUtmMarks(config.extraParams || {});
          } else {
            utmMarksField.value = location.search.slice(1);
          }
        }

        var locationField = form.querySelector('input[name="subscription_attributes_location"]');
        if (locationField) {
          locationField.value = location.origin + location.pathname;
        }

        var importGroupField = form.querySelector('input[name="subscription_attributes_televoxImportGroup"]');
        if (importGroupField) {
          importGroupField.value = importGroup;
        }

        var integrationField = form.querySelector('input[name="subscription_attributes_televoxIntegration"]');
        if (integrationField) {
          integrationField.value = true;
        }

        var rulesField = form.querySelector('input[name="subscription_attributes_rules"]');
        if (rulesField && config.rules) {
          rulesField.value = Array.isArray(config.rules) ? config.rules.join(',') : config.rules;
        }
      } catch (error) {
        console.error('[cp_tpl.forms.televox] Error in updateFormData:', error);
      }
    }

    function initForForms(formIds) {
      var forms = getFormsByIds(formIds);

      forms.forEach(function (form) {
        if (form.dataset.cpTplTelevoxInited) return;

        form.dataset.cpTplTelevoxInited = '1';

        fields.forEach(function (fieldName) {
          insertHiddenInput(form, fieldName, '');
        });

        updateFormData(form);

        form.addEventListener('click', function () {
          updateFormData(form);
        }, true);

        form.addEventListener('submit', function () {
          updateFormData(form);
        }, true);

        form.addEventListener('change', function () {
          updateFormData(form);
        }, true);
      });
    }

    if (config.autoSelect === false) {
      initForForms(config.formIds || window[globalName] || []);
      return;
    }

    if (Array.isArray(window[globalName]) && window[globalName].length) {
      initForForms(window[globalName]);
      return;
    }

    cp.forms.selectAll({
      globalName: globalName,
      quietTime: typeof config.selectAllQuietTime === 'number' ? config.selectAllQuietTime : 0,
      waitForStableDom: config.waitForStableDom === true,
      onReady: initForForms
    });
  };

})(window, document);

(function (window, document) {
  'use strict';

  var cp = window.cp_tpl = window.cp_tpl || {};
  cp.b2b = cp.b2b || {};

  var b2bState = {
    hitId: '',
    hitPromise: null,
    timezone: ''
  };

  var zoneData = [
    { num: '-11', text: 'Pacific/Midway' },
    { num: '-10', text: 'Pacific/Honolulu' },
    { num: '-9', text: 'America/Anchorage' },
    { num: '-8', text: 'America/Los_Angeles' },
    { num: '-7', text: 'America/Phoenix' },
    { num: '-6', text: 'America/Costa_Rica' },
    { num: '-5', text: 'America/Jamaica' },
    { num: '-4', text: 'America/Puerto_Rico' },
    { num: '-3', text: 'America/Araguaina' },
    { num: '-2', text: 'Atlantic/South_Georgia' },
    { num: '-1', text: 'Atlantic/Cape_Verde' },
    { num: '0', text: 'America/Danmarkshavn' },
    { num: '1', text: 'Europe/Berlin' },
    { num: '2', text: 'Europe/Kaliningrad' },
    { num: '3', text: 'Europe/Moscow' },
    { num: '4', text: 'Europe/Volgograd' },
    { num: '5', text: 'Asia/Yekaterinburg' },
    { num: '6', text: 'Asia/Omsk' },
    { num: '7', text: 'Asia/Tomsk' },
    { num: '8', text: 'Asia/Irkutsk' },
    { num: '9', text: 'Asia/Yakutsk' },
    { num: '10', text: 'Asia/Vladivostok' },
    { num: '11', text: 'Asia/Magadan' },
    { num: '12', text: 'Asia/Kamchatka' },
    { num: '13', text: 'Pacific/Auckland' },
    { num: '14', text: 'Pacific/Apia' }
  ];

  function onReady(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
    } else {
      callback();
    }
  }

  function cleanObject(object) {
    var result = {};

    Object.keys(object || {}).forEach(function (key) {
      var value = object[key];

      if (value === undefined || value === null) return;
      if (typeof value === 'string' && value.trim() === '') return;

      result[key] = value;
    });

    return result;
  }

  function normalizePhone(phone) {
    return String(phone || '')
      .trim()
      .replace(/[^\d+]/g, '')
      .replace(/(?!^)\+/g, '');
  }

  function getFormFields(form) {
    var data = {};
    var formData = new FormData(form);

    formData.forEach(function (value, key) {
      if (value === undefined || value === null) return;
      if (typeof value === 'string' && value.trim() === '') return;

      if (data[key]) {
        data[key] = Array.isArray(data[key])
          ? data[key].concat(value)
          : [data[key], value];
      } else {
        data[key] = value;
      }
    });

    return data;
  }

  function getParamsFromUrl() {
    var data = {};
    var params = new URLSearchParams(window.location.search);

    params.forEach(function (value, key) {
      if (data[key]) {
        data[key] = Array.isArray(data[key])
          ? data[key].concat(value)
          : [data[key], value];
      } else {
        data[key] = value;
      }
    });

    return data;
  }

  function pushSuccessEvent(formId, serviceTypeKey, wasBump) {
    window.dataLayer = window.dataLayer || [];

    window.dataLayer.push({
      event: '_orders_form_sent_success',
      formId: formId || '',
      stk: serviceTypeKey || '',
      isBump: String(Boolean(wasBump))
    });
  }

  function closeTildaPopupsAndOpenThankyou() {
    document.body.classList.remove('t-body_success-popup-showed');
    document.body.classList.remove('t-body_scroll-locked');

    try {
      var closePopupLink = document.querySelector('a[href="#closeallpopup"]');
      var thankyouLink = document.querySelector('a[href="#thankyou"]');

      if (closePopupLink) closePopupLink.click();
      if (thankyouLink) thankyouLink.click();
    } catch (error) {}
  }

  function addT396SuccessHandler(handler, config) {
    config = config || {};

    if (typeof cp.t396Success === 'function') {
      cp.t396Success(handler, {
        stage: config.stage || 'before'
      });

      return;
    }

    var original = window.t396_onSuccess;

    window.t396_onSuccess = function (formObject) {
      handler.call(this, {
        form: formObject && formObject[0] ? formObject[0] : formObject,
        formObject: formObject,
        callbackArguments: arguments
      });

      if (typeof original === 'function') {
        original.apply(this, arguments);
      }
    };
  }

  function readHitOnce(globalName) {
    try {
      if (
        window.skyengTrackHits &&
        typeof window.skyengTrackHits.get_current_hit_id === 'function'
      ) {
        b2bState.hitId = window.skyengTrackHits.get_current_hit_id() || '';
        window[globalName] = b2bState.hitId;

        return b2bState.hitId;
      }
    } catch (error) {}

    return b2bState.hitId || window[globalName] || '';
  }

  cp.b2b.hit = function (config) {
    config = config || {};

    var delay = typeof config.delay === 'number' ? config.delay : 0;
    var retries = typeof config.retries === 'number' ? config.retries : 20;
    var retryDelay = typeof config.retryDelay === 'number' ? config.retryDelay : 250;
    var globalName = config.globalName || 'getHit';

    window[globalName] = window[globalName] || '';

    function readHit(attempt, resolve) {
      attempt = attempt || 0;

      var hitId = readHitOnce(globalName);

      if (hitId || attempt >= retries) {
        resolve(hitId || '');
        return;
      }

      setTimeout(function () {
        readHit(attempt + 1, resolve);
      }, retryDelay);
    }

    b2bState.hitPromise = new Promise(function (resolve) {
      onReady(function () {
        setTimeout(function () {
          readHit(0, resolve);
        }, delay);
      });
    });

    return {
      get: function () {
        return readHitOnce(globalName);
      },
      ready: b2bState.hitPromise,
      refresh: function () {
        b2bState.hitPromise = new Promise(function (resolve) {
          readHit(0, resolve);
        });

        return b2bState.hitPromise;
      }
    };
  };

  cp.b2b.zone = function (config) {
    config = config || {};

    var globalName = config.globalName || 'getZone';
    var offset = new Date().getTimezoneOffset() / -60;
    var matchedZone = '';

    zoneData.forEach(function (item) {
      if (Number(item.num) === Number(offset)) {
        matchedZone = item.text;
      }
    });

    b2bState.timezone = matchedZone;
    window[globalName] = matchedZone;

    return matchedZone;
  };

  cp.b2b.getMeta = function () {
    readHitOnce('getHit');

    return cleanObject({
      hitId: b2bState.hitId || window.getHit,
      timezone: b2bState.timezone || window.getZone
    });
  };

  cp.b2b.getMetaAsync = function () {
    var hitPromise = b2bState.hitPromise || cp.b2b.hit().ready;

    return hitPromise.then(function () {
      return cp.b2b.getMeta();
    });
  };

  cp.b2b.order = function (config) {
    config = config || {};

    var apiUrl = config.apiUrl || 'https://corp.skyeng.ru/landing/public/v2/order';

    var orderConfig = Object.assign({
      generateLoginLinkTo: 'https://student.skyeng.ru/',
      landing_param_key: 'utm_page'
    }, config.orderConfig || {});

    var childCourseValue = config.childCourseValue || 'Репетиторы для детей';
    var openThankyou = config.openThankyou !== false;
    var redirectToLoginLink = config.redirectToLoginLink !== false;

    function createFormSnapshot(form) {
      return {
        form: form,
        formId: form && form.id ? form.id : '',
        formFields: form ? getFormFields(form) : {},
        urlParams: getParamsFromUrl()
      };
    }

    function normalizeFormSnapshot(formOrSnapshot) {
      if (formOrSnapshot && formOrSnapshot.formFields) {
        return formOrSnapshot;
      }

      return createFormSnapshot(formOrSnapshot);
    }

    function isChildForm(form, payload) {
      var payloadChildName = payload && payload.childName;

      if (payloadChildName && String(payloadChildName).trim() !== '') {
        return true;
      }

      if (form && form.querySelector) {
        var childNameInput = form.querySelector('input[name="childName"]');
        var childNameInputValue = childNameInput ? childNameInput.value : '';

        if (childNameInputValue && String(childNameInputValue).trim() !== '') {
          return true;
        }
      }

      return payload && payload.courseType === childCourseValue;
    }

    function applyChildFormLogic(form, payload) {
      if (!isChildForm(form, payload)) {
        delete payload.childName;
        return payload;
      }

      var name = payload.name;
      var email = payload.email;
      var phone = payload.phone;

      delete payload.name;
      delete payload.email;
      delete payload.phone;

      return cleanObject(Object.assign({}, payload, {
        childName: payload.childName || 'Ребёнок',
        parentName: name,
        parentEmail: email,
        parentPhone: phone
      }));
    }

    function buildPayload(formOrSnapshot, globalMeta) {
      var formSnapshot = normalizeFormSnapshot(formOrSnapshot);
      var form = formSnapshot.form;
      var formFields = formSnapshot.formFields || {};
      var urlParams = formSnapshot.urlParams || {};

      var payload = Object.assign(
        {},
        formFields,
        urlParams,
        orderConfig,
        globalMeta || cp.b2b.getMeta()
      );

      if (payload.phone) {
        payload.phone = normalizePhone(payload.phone);
      }

      payload = applyChildFormLogic(form, payload);

      if (typeof config.transformPayload === 'function') {
        payload = config.transformPayload(payload, {
          form: form,
          formSnapshot: formSnapshot,
          formFields: formFields,
          urlParams: urlParams
        }) || payload;
      }

      return cleanObject(payload);
    }

    function sendOrder(formOrSnapshot) {
      var formSnapshot = normalizeFormSnapshot(formOrSnapshot);
      var form = formSnapshot.form;
      var payload = null;

      return cp.b2b.getMetaAsync().then(function (globalMeta) {
        payload = buildPayload(formSnapshot, globalMeta);

        return fetch(apiUrl, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json; charset=UTF-8'
          },
          body: JSON.stringify(payload)
        })
          .then(function (response) {
            if (!response.ok) {
              throw response;
            }

            return response.json();
          })
          .then(function (data) {
            var responseData = data && data.data ? data.data : {};
            var wasBump = responseData.wasBump === true;

            if (openThankyou) {
              closeTildaPopupsAndOpenThankyou();
            }

            pushSuccessEvent(formSnapshot.formId, payload.serviceTypeKey, wasBump);

            if (typeof config.onSuccess === 'function') {
              config.onSuccess({
                data: data,
                responseData: responseData,
                payload: payload,
                form: form,
                formSnapshot: formSnapshot,
                wasBump: wasBump
              });
            }

            if (redirectToLoginLink && responseData.loginLink) {
              window.location.href = responseData.loginLink;
            }

            return data;
          })
          .catch(function (error) {
            console.error('[cp_tpl.b2b.order] custom form submit error', error);

            if (typeof config.onError === 'function') {
              config.onError(error, {
                form: form,
                formSnapshot: formSnapshot,
                payload: payload
              });
            }
          });
      });
    }

    cp.b2b.hit();
    cp.b2b.zone();

    addT396SuccessHandler(function (formSubmission) {
      var form = formSubmission.form;

      if (!form) return;

      var formSnapshot = createFormSnapshot(form);

      sendOrder(formSnapshot);
    }, {
      stage: 'before'
    });

    return {
      buildPayload: buildPayload,
      createFormSnapshot: createFormSnapshot,
      send: sendOrder
    };
  };

})(window, document);

(function (window) {
  'use strict';

  var cp = window.cp_tpl = window.cp_tpl || {};
  cp.cjm = cp.cjm || {};

    cp.cjm.products = [{
            brand: 'skysmart',
            label: 'Английский язык',
            selectValues: ['Английский', 'Английский язык', 'english'],
            id: 'kid_mini_course_kids_english_junior',
            selectedStk: 'mini_course_kids_english_junior'
        },
        {
            brand: 'skysmart',
            label: 'Английский язык премиум',
            selectValues: ['Английский премиум', 'Английский язык премиум', 'english premium'],
            id: 'kid_english_junior_not_native_speaker_premium',
            selectedStk: 'english_junior_not_native_speaker_premium'
        },
        {
            brand: 'skysmart',
            label: 'Шахматы',
            selectValues: ['Шахматы', 'Шахматы индивидуальные'],
            id: 'kid_chess_kids_f2f',
            selectedStk: 'chess_kids_f2f'
        },
        {
            brand: 'skysmart',
            label: 'Шахматы',
            selectValues: ['Шахматы короткие'],
            id: 'kid_chess_kids_f2f_short_lessons',
            selectedStk: 'chess_kids_f2f_short_lessons'
        },
        {
            brand: 'skysmart',
            label: 'Математика',
            selectValues: ['Математика', 'math'],
            id: 'kid_mini_course_kids_math',
            selectedStk: 'mini_course_kids_math'
        },
        {
            brand: 'skysmart',
            label: 'Греческий',
            selectValues: ['Греческий', 'Греческий язык', 'greek'],
            id: 'kid_greek_junior_not_native_speaker_premium',
            selectedStk: 'greek_junior_not_native_speaker_premium'
        },
        {
            brand: 'skyeng',
            label: 'Греческий',
            selectValues: ['Греческий', 'Греческий язык', 'greek'],
            id: 'adult_greek_not_native_speaker_premium',
            selectedStk: 'greek_adult_not_native_speaker_premium'
        },
        {
            brand: 'skysmart',
            label: 'Испанский',
            selectValues: ['Испанский', 'Испанский язык', 'spanish'],
            id: 'kid_spanish_junior_not_native_speaker_premium',
            selectedStk: 'spanish_junior_not_native_speaker_premium'
        },
        {
            brand: 'skyeng',
            label: 'Испанский',
            selectValues: ['Испанский', 'Испанский язык', 'spanish'],
            id: 'adult_spanish_not_native_speaker_premium',
            selectedStk: 'spanish_adult_not_native_speaker_premium'
        },
        {
            brand: 'skysmart',
            label: 'Итальянский',
            selectValues: ['Итальянский', 'Итальянский язык', 'italian'],
            id: 'kid_italian_junior_not_native_speaker_premium',
            selectedStk: 'italian_junior_not_native_speaker_premium'
        },
        {
            brand: 'skyeng',
            label: 'Итальянский',
            selectValues: ['Итальянский', 'Итальянский язык', 'italian'],
            id: 'adult_italian_not_native_speaker_premium',
            selectedStk: 'italian_adult_not_native_speaker_premium'
        },
        {
            brand: 'skysmart',
            label: 'Китайский',
            selectValues: ['Китайский', 'Китайский язык', 'chinese'],
            id: 'kid_chinese_junior_not_native_speaker_premium',
            selectedStk: 'chinese_junior_not_native_speaker_premium'
        },
        {
            brand: 'skyeng',
            label: 'Китайский',
            selectValues: ['Китайский', 'Китайский язык', 'chinese'],
            id: 'adult_chinese_not_native_speaker_premium',
            selectedStk: 'chinese_adult_not_native_speaker_premium'
        },
        {
            brand: 'skysmart',
            label: 'Корейский',
            selectValues: ['Корейский', 'Корейский язык', 'korean'],
            id: 'kid_korean_junior_not_native_speaker_premium',
            selectedStk: 'korean_junior_not_native_speaker_premium'
        },
        {
            brand: 'skyeng',
            label: 'Корейский',
            selectValues: ['Корейский', 'Корейский язык', 'korean'],
            id: 'adult_korean_not_native_speaker_premium',
            selectedStk: 'korean_adult_not_native_speaker_premium'
        },
        {
            brand: 'skysmart',
            label: 'Немецкий',
            selectValues: ['Немецкий', 'Немецкий язык', 'german'],
            id: 'kid_german_junior_not_native_speaker_premium',
            selectedStk: 'german_junior_not_native_speaker_premium'
        },
        {
            brand: 'skyeng',
            label: 'Немецкий',
            selectValues: ['Немецкий', 'Немецкий язык', 'german'],
            id: 'adult_german_not_native_speaker_premium',
            selectedStk: 'german_adult_not_native_speaker_premium'
        },
        {
            brand: 'skysmart',
            label: 'Португальский',
            selectValues: ['Португальский', 'Португальский язык', 'portuguese'],
            id: 'kid_portuguese_junior_not_native_speaker_premium',
            selectedStk: 'portuguese_junior_not_native_speaker_premium'
        },
        {
            brand: 'skyeng',
            label: 'Португальский',
            selectValues: ['Португальский', 'Португальский язык', 'portuguese'],
            id: 'adult_portuguese_not_native_speaker_premium',
            selectedStk: 'portuguese_adult_not_native_speaker_premium'
        },
        {
            brand: 'skysmart',
            label: 'Турецкий',
            selectValues: ['Турецкий', 'Турецкий язык', 'turkish'],
            id: 'kid_turkish_junior_not_native_speaker_premium',
            selectedStk: 'turkish_junior_not_native_speaker_premium'
        },
        {
            brand: 'skyeng',
            label: 'Турецкий',
            selectValues: ['Турецкий', 'Турецкий язык', 'turkish'],
            id: 'adult_turkish_not_native_speaker_premium',
            selectedStk: 'turkish_adult_not_native_speaker_premium'
        },
        {
            brand: 'skysmart',
            label: 'Французский',
            selectValues: ['Французский', 'Французский язык', 'french'],
            id: 'kid_french_junior_not_native_speaker_premium',
            selectedStk: 'french_junior_not_native_speaker_premium'
        },
        {
            brand: 'skyeng',
            label: 'Французский',
            selectValues: ['Французский', 'Французский язык', 'french'],
            id: 'adult_french_not_native_speaker_premium',
            selectedStk: 'french_adult_not_native_speaker_premium'
        },
        {
            brand: 'skysmart',
            label: 'Японский',
            selectValues: ['Японский', 'Японский язык', 'japanese'],
            id: 'kid_japanese_junior_not_native_speaker_premium',
            selectedStk: 'japanese_junior_not_native_speaker_premium'
        },
        {
            brand: 'skyeng',
            label: 'Японский',
            selectValues: ['Японский', 'Японский язык', 'japanese'],
            id: 'adult_japanese_not_native_speaker_premium',
            selectedStk: 'japanese_adult_not_native_speaker_premium'
        },
        {
            brand: 'skyeng',
            label: 'Английский премиум',
            selectValues: ['Английский премиум', 'Английский язык премиум', 'english premium'],
            id: 'adult_english_not_native_speaker_premium',
            selectedStk: 'english_adult_not_native_speaker_premium'
        },
        {
            brand: 'skyeng',
            label: 'Английский',
            selectValues: ['Английский', 'Английский язык', 'english'],
            id: 'adult_english_adult_not_native_speaker_course_elementary',
            selectedStk: 'english_adult_not_native_speaker_course_elementary'
        },
        {
            brand: 'skyeng',
            label: 'Английский стандартный',
            selectValues: [],
            id: 'adult_english_adult_not_native_speaker',
            selectedStk: 'english_adult_not_native_speaker'
        },
        {
            brand: 'skyeng',
            label: 'Английский гибкий',
            selectValues: ['Гибкий'],
            id: 'adult_english_adult_kit_flex',
            productKitCode: 'english_adult_kit',
            kitTariffUuid: '37764e2b-8d53-4065-b548-9d56b43ef2cf'
        },
         {
            brand: 'skyeng',
            label: 'Английский базовый',
            selectValues: ['Базовый'],
            id: 'adult_english_adult_kit_base',
            productKitCode: 'english_adult_kit',
            kitTariffUuid: '08fb839a-a9ce-42f6-ab8b-0074ec6881db'
        },
         {
            brand: 'skyeng',
            label: 'Английский про',
            selectValues: ['Про'],
            id: 'adult_english_adult_kit_pro',
            productKitCode: 'english_adult_kit',
            kitTariffUuid: 'de3a57ae-6c06-453a-a791-5c111cc4395a'
        },
         {
            brand: 'skyeng',
            label: 'Английский максимальный',
            selectValues: ['Максимальный'],
            id: 'adult_english_adult_kit_max',
            productKitCode: 'english_adult_kit',
            kitTariffUuid: '2d9c0b46-a808-475f-8966-95cd53aa7ed4'
        },
         {
            brand: 'skyeng',
            label: 'Английский комплектация',
            selectValues: ['Комплектация'],
            id: 'adult_english_adult_kit',
            productKitCode: 'english_adult_kit',
            kitTariffUuid: 'b7e3366e-2f4d-445d-aef0-54864c301b0e'
        },
        {
            brand: 'skysmart',
            id: 'kid_mini_course_kids_russian',
            label: 'Русский язык',
            selectValues: ['Русский', 'Русский язык', 'russian'],
            selectedStk: 'mini_course_kids_russian'
        },
        {
            brand: 'skysmart',
            id: 'kid_mini_course_kids_social_science',
            label: 'Обществознание',
            selectValues: ['Обществознание', 'social science'],
            selectedStk: 'mini_course_kids_social_science'
        },
        {
            brand: 'skysmart',
            id: 'kid_mini_course_kids_physics',
            label: 'Физика',
            selectValues: ['Физика', 'physics'],
            selectedStk: 'mini_course_kids_physics'
        },
        {
            brand: 'skysmart',
            id: 'kid_mini_course_kids_chemistry',
            label: 'Химия',
            selectValues: ['Химия', 'chemistry'],
            selectedStk: 'mini_course_kids_chemistry'
        },
        {
            brand: 'skysmart',
            id: 'kid_mini_course_cc_python_kids_pl',
            label: 'Программирование',
            selectValues: ['Программирование', 'programming', 'Программирование на Python'],
            selectedStk: 'mini_course_cc_python_kids_pl'
        },
        {
            brand: 'skysmart',
            id: 'kid_math_kids_exam_premium',
            label: 'Подготовка к ЕГЭ и ОГЭ',
            selectValues: ['Подготовка к ЕГЭ и ОГЭ', 'ЕГЭ', 'ОГЭ', 'exam'],
            selectedStk: 'math_kids_exam_premium'
        },
        {
            brand: 'skysmart',
            id: 'kid_preschool_kids_f2f',
            label: 'Дошкольная подготовка',
            selectValues: ['Дошкольная подготовка', 'preschool', 'Подготовка к школе'],
            selectedStk: 'preschool_kids_f2f'
        },
        {
            brand: 'skysmart',
            id: 'kid_languages_other',
            label: 'Другие иностранные языки',
            selectValues: ['Другие иностранные языки', 'other languages'],
            selectedStk: 'french_junior_not_native_speaker_premium'
        },
        {
            brand: 'skysmart',
            id: 'kid_lc_exam_ege_webinar_sprint26',
            label: 'ЕГЭ',
            selectValues: ['ЕГЭ', 'exam'],
            selectedStk: '',
            nativeStk: '',
            productKitCode: 'lc_exam_ege_webinar_sprint26',
            kitTariffUuid: '2686aa95-95e4-48fe-9fbc-6b3d2654ca58'
        },
        {
            brand: 'skysmart',
            id: 'kid_lc_exam_oge_webinar_sprint26',
            label: 'ОГЭ',
            selectValues: ['ОГЭ', 'exam'],
            selectedStk: '',
            nativeStk: '',
            productKitCode: 'lc_exam_oge_webinar_sprint26',
            kitTariffUuid: 'e3dcc4f2-eb19-4c2f-8329-789f5243b70a'
        },
        {
            brand: 'skysmart',
            label: '5-11 класс',
            selectValues: ['Домашний лицей 5-11 класс'],
            id: 'kid_skysmart_homeschooling_5_11_grade',
            productKitCode: 'skysmart_homeschooling_8_grade',
            kitTariffUuid: 'b01d1028-b73c-45e8-87a7-bc126302c5ef'
        },
        {
            brand: 'skysmart',
            label: '1-11 класс',
            selectValues: ['Домашний лицей', 'Домашний лицей 1-11 класс'],
            id: 'kid_skysmart_homeschooling_1_11_grade',
            productKitCode: 'skysmart_homeschooling_8_grade',
            kitTariffUuid: 'eb5edce8-e4e5-420e-9647-5c482eaf322d'
        },
        {
            brand: 'skysmart',
            id: 'kid_skysmart_homeschooling_5_grade',
            label: '5 класс',
            selectValues: ['Домашний лицей 5 класс'],
            productKitCode: 'skysmart_homeschooling_5_grade',
            kitTariffUuid: '55c18d55-b9fc-4a0c-a541-d3a7299cfe75'
        },
        {
            brand: 'skysmart',
            id: 'kid_skysmart_homeschooling_6_grade',
            label: '6 класс',
            selectValues: ['Домашний лицей 6 класс'],
            productKitCode: 'skysmart_homeschooling_6_grade',
            kitTariffUuid: 'acfeaa6f-91f6-4f9e-94d3-8a8434260bc9'
        },
        {
            brand: 'skysmart',
            id: 'kid_skysmart_homeschooling_7_grade',
            label: '7 класс',
            selectValues: ['Домашний лицей 7 класс'],
            productKitCode: 'skysmart_homeschooling_7_grade',
            kitTariffUuid: '0c2343c8-5fa9-42de-bc2f-7597dea41ea6'
        },
        {
            brand: 'skysmart',
            id: 'kid_skysmart_homeschooling_8_grade',
            label: '8 класс',
            selectValues: ['Домашний лицей 8 класс'],
            productKitCode: 'skysmart_homeschooling_8_grade',
            kitTariffUuid: 'b01d1028-b73c-45e8-87a7-bc126302c5ef'
        }, 
        {
            brand: 'skysmart',
            id: 'kid_skysmart_homeschooling_9_grade',
            label: '9 класс',
            selectValues: ['Домашний лицей 9 класс'],
            productKitCode: 'skysmart_homeschooling_9_grade',
            kitTariffUuid: '0952b74d-bd1c-4efb-9e62-0fba4cedefba'
        },
        {
            brand: 'skysmart',
            id: 'kid_skysmart_homeschooling_10_grade',
            label: '10 класс',
            selectValues: ['Домашний лицей 10 класс'],
            productKitCode: 'skysmart_homeschooling_10_grade',
            kitTariffUuid: 'fc1286a3-59f4-4941-980f-74bed3e7a280'
        },
        {
            brand: 'skysmart',
            id: 'kid_skysmart_homeschooling_11_grade',
            label: '11 класс',
            selectValues: ['Домашний лицей 11 класс'],
            productKitCode: 'skysmart_homeschooling_11_grade',
            kitTariffUuid: 'b36f80e4-aef9-4e84-be20-aac8c6a1333f'
        },
        {
            brand: 'skysmart',
            label: 'Разработка Python, индивидуальные уроки',
            selectValues: [],
            id: 'kid_mini_course_cc_python_kids_f2f',
            selectedStk: 'mini_course_cc_python_kids_f2f'
        },
        {
            brand: 'skysmart',
            label: 'Курсы по английскому языку для малышей 50 минут',
            selectValues: [],
            id: 'kid_mini_course_kids_english_klp_50',
            selectedStk: 'mini_course_kids_english_klp_50'
        }
    ];

})(window);

(function (window, document) {
  'use strict';

  var cp = window.cp_tpl = window.cp_tpl || {};
  cp.cjm = cp.cjm || {};
  cp.cjm.products = cp.cjm.products || [];
  cp.cjm.pageProducts = cp.cjm.pageProducts || [];

  function onReady(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
    } else {
      callback();
    }
  }

  function waitForEasyPaymentFlow(callback, attempt) {
    attempt = attempt || 0;

    if (
      window.easyPaymentFlow &&
      typeof window.easyPaymentFlow.onReady === 'function'
    ) {
      window.easyPaymentFlow.onReady(callback);
      return;
    }

    if (attempt < 80) {
      setTimeout(function () {
        waitForEasyPaymentFlow(callback, attempt + 1);
      }, 250);
      return;
    }

    console.error('[cp_tpl.cjm] window.easyPaymentFlow не найден.');
  }

  function normalizeValue(value) {
    return String(value || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
  }

  function hasValue(value) {
    return value != null && value !== '';
  }

  function getHiddenFieldsValues() {
    if (cp.hiddenFields && typeof cp.hiddenFields.getValues === 'function') {
      return cp.hiddenFields.getValues();
    }

    return {};
  }

  function getCjmComment(options) {
    options = options || {};

    if (hasValue(options.comment)) {
      return options.comment;
    }

    if (options.extraParams && hasValue(options.extraParams.comment)) {
      return options.extraParams.comment;
    }

    var hiddenFields = getHiddenFieldsValues();

    if (hasValue(hiddenFields.comment)) {
      return hiddenFields.comment;
    }

    return '';
  }

  function warnDuplicateProductIds(products, sourceName, config) {
    products = products || [];
    config = config || {};

    var groups = {};

    getAllProducts(products).forEach(function (product, index) {
      if (!product || !product.id) return;

      groups[product.id] = groups[product.id] || [];
      groups[product.id].push({
        product: product,
        index: index
      });
    });

    Object.keys(groups).forEach(function (id) {
      if (groups[id].length <= 1) return;

      var message = '[cp_tpl.cjm] Дублируется product id "' + id + '". Первый продукт с этим id будет иметь приоритет, остальные могут быть проигнорированы.';

      console.error(message, {
        source: sourceName || 'products',
        duplicates: groups[id]
      });

      if (config.alertOnDuplicateIds === true && window.alert) {
        window.alert(message);
      }
    });
  }

  function getClosestDataAttr(element, attrName) {
    var current = element;

    while (current && current !== document) {
      if (current.getAttribute && current.getAttribute(attrName)) {
        return current.getAttribute(attrName);
      }

      current = current.parentNode;
    }

    return '';
  }

  function getCustomProducts(configOrProducts) {
    if (Array.isArray(configOrProducts)) {
      return configOrProducts;
    }

    return configOrProducts && Array.isArray(configOrProducts.products)
      ? configOrProducts.products
      : [];
  }

  function getProductSources(configOrProducts) {
    return [
      {
        name: 'cjm.init products',
        products: getCustomProducts(configOrProducts)
      },
      {
        name: 'cjm.addProducts pageProducts',
        products: cp.cjm.pageProducts || []
      },
      {
        name: 'default cp.cjm.products',
        products: cp.cjm.products || []
      }
    ];
  }

  function getAllProducts(configOrProducts) {
    return getProductSources(configOrProducts).reduce(function (result, source) {
      return result.concat(source.products || []);
    }, []);
  }

  function productToEasyPaymentConfig(product) {
    var result = {
      id: product.id,
      label: product.label
    };

    if (product.selectedStk) {
      result.selectedStk = product.selectedStk;
    }

    if (product.productKitCode) {
      result.productKitCode = product.productKitCode;
    }

    if (product.kitTariffUuid) {
      result.kitTariffUuid = product.kitTariffUuid;
    }

    return result;
  }

  function getProductConfigurations(configOrProducts) {
    var usedIds = {};
    var result = [];

    getAllProducts(configOrProducts).forEach(function (product) {
      if (!product.id || usedIds[product.id]) return;

      usedIds[product.id] = true;
      result.push(productToEasyPaymentConfig(product));
    });

    return result;
  }

  function getFormFieldElement(form, names, options) {
    if (!form || !form.querySelector) return null;

    names = Array.isArray(names) ? names : [names];
    options = options || {};

    for (var i = 0; i < names.length; i++) {
      var name = names[i];
      var input = form.querySelector('input[name="' + name + '"], select[name="' + name + '"], textarea[name="' + name + '"]');

      if (!input || !hasValue(input.value)) {
        continue;
      }

      if (
        options.ignoreAutoProductId === true &&
        input.dataset &&
        input.dataset.cpTplCjmProductSource === 'auto'
      ) {
        continue;
      }

      // cjmProductId passed through cp.hiddenFields is a static form value,
      // not a source of truth for CJM product resolution. Dynamic CJM values
      // written by map/auto keep cpTplCjmProductSource and are still supported.
      if (
        options.ignoreStaticHiddenFieldsProductId === true &&
        input.dataset &&
        input.dataset.cpTplHiddenFieldsInited === '1' &&
        !input.dataset.cpTplCjmProductSource
      ) {
        continue;
      }

      return input;
    }

    return null;
  }

  function getFormFieldValue(form, names, options) {
    var input = getFormFieldElement(form, names, options);

    return input ? input.value : '';
  }

  function getProductIdFieldNames(config) {
    config = config || {};

    var names = [
      config.productIdFieldName,
      'cjmProductId',
      'productConfigId',
      'cpProductId'
    ].filter(Boolean);

    return names.filter(function (name, index) {
      return names.indexOf(name) === index;
    });
  }

  function getProductIdFromForm(form, config, options) {
    return getFormFieldValue(form, getProductIdFieldNames(config), options);
  }

  function getProductIdInputFromForm(form, config) {
    if (!form || !form.querySelector) return null;

    var names = getProductIdFieldNames(config);

    for (var i = 0; i < names.length; i++) {
      var input = form.querySelector('input[name="' + names[i] + '"]');

      if (input) {
        return input;
      }
    }

    return null;
  }

  function getMapProductId(mapValue) {
    if (!mapValue) return '';

    if (typeof mapValue === 'string') {
      return mapValue;
    }

    if (typeof mapValue === 'object') {
      return mapValue.productId || mapValue.id || mapValue.value || '';
    }

    return '';
  }

  function getMappedProductIdFromMap(map, select) {
    if (!map || !select) return '';

    var selectedOption = select.options && select.options[select.selectedIndex];
    var selectedValue = select.value;
    var selectedLabel = selectedOption ? selectedOption.textContent.trim() : selectedValue;

    var keys = [
      selectedValue,
      selectedLabel,
      normalizeValue(selectedValue),
      normalizeValue(selectedLabel)
    ];

    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];

      if (key && Object.prototype.hasOwnProperty.call(map, key)) {
        return getMapProductId(map[key]);
      }
    }

    return '';
  }

  function resolveProductIdFromMaps(select, config) {
    config = config || {};

    var maps = [];

    if (config.productIdMap) {
      maps.push({
        map: config.productIdMap
      });
    }

    if (Array.isArray(config.productIdMaps)) {
      maps = maps.concat(config.productIdMaps);
    }

    for (var i = 0; i < maps.length; i++) {
      var item = maps[i] || {};
      var selector = item.selectSelector || item.selector;

      if (selector && (!select.matches || !select.matches(selector))) {
        continue;
      }

      var productId = getMappedProductIdFromMap(item.map || item.values || {}, select);

      if (productId) {
        return productId;
      }
    }

    return '';
  }

  function setFormProductId(form, productId, config, source) {
    if (!form) return;

    var fieldName = (config && config.productIdFieldName) || 'cjmProductId';
    var input = getOrCreateHiddenInput(form, fieldName);

    setVal(input, productId || '');

    if (input.dataset) {
      input.dataset.cpTplCjmProductSource = source || (productId ? 'manual' : '');
    }
  }

  function hasProductIdMapForSelect(select, config) {
    config = config || {};

    if (config.productIdMap) {
      return true;
    }

    if (!Array.isArray(config.productIdMaps)) {
      return false;
    }

    return config.productIdMaps.some(function (item) {
      item = item || {};

      var selector = item.selectSelector || item.selector;

      return !selector || select.matches && select.matches(selector);
    });
  }

  function clearMappedProductIdFromForm(form, config) {
    var input = getProductIdInputFromForm(form, config);

    if (!input || !input.dataset) return;

    if (input.dataset.cpTplCjmProductSource === 'map') {
      setVal(input, '');
      input.dataset.cpTplCjmProductSource = '';
    }
  }

  function applyProductIdMapToSelect(select, config) {
    var productId = resolveProductIdFromMaps(select, config);
    var form = select.closest ? select.closest('form') : null;

    if (productId) {
      setFormProductId(form, productId, config, 'map');
      return productId;
    }

    if (hasProductIdMapForSelect(select, config)) {
      clearMappedProductIdFromForm(form, config);
    }

    return '';
  }

  function getSelectContext(select, config) {
    var selectedOption = select.options[select.selectedIndex];
    var form = select.closest ? select.closest('form') : null;

    return {
      form: form,

      brand:
        select.getAttribute('data-cp-brand') ||
        getClosestDataAttr(select, 'data-cp-brand'),

      mode:
        select.getAttribute('data-cp-mode') ||
        getClosestDataAttr(select, 'data-cp-mode'),

      productId:
        selectedOption && selectedOption.getAttribute('data-cp-product-id') ||
        select.getAttribute('data-cp-product-id') ||
        getClosestDataAttr(select, 'data-cp-product-id') ||
        getProductIdFromForm(form, config, {
          ignoreAutoProductId: true,
          ignoreStaticHiddenFieldsProductId: true
        }),

      selectedValue: select.value,

      selectedLabel: selectedOption
        ? selectedOption.textContent.trim()
        : select.value
    };
  }

  function getElementContext(element, config) {
    var form = element.closest ? element.closest('form') : null;

    return {
      form: form,

      brand:
        element.getAttribute('data-cp-brand') ||
        getClosestDataAttr(element, 'data-cp-brand'),

      productId:
        element.getAttribute('data-cp-product-id') ||
        getClosestDataAttr(element, 'data-cp-product-id') ||
        getProductIdFromForm(form, config, {
          ignoreStaticHiddenFieldsProductId: true
        }),

      selectedValue:
        element.getAttribute('data-cp-value') ||
        element.getAttribute('data-cp-product-value') ||
        getClosestDataAttr(element, 'data-cp-value') ||
        '',

      selectedLabel:
        element.getAttribute('data-cp-label') ||
        element.textContent && element.textContent.trim() ||
        ''
    };
  }

  function matchByProductId(context, configOrProducts) {
    if (!context.productId) return null;

    var sources = getProductSources(configOrProducts);
    var matched = null;

    sources.some(function (source) {
      matched = (source.products || []).find(function (product) {
        return product.id === context.productId;
      }) || null;

      return Boolean(matched);
    });

    if (!matched) {
      console.warn('[cp_tpl.cjm] Продукт с таким productId не найден:', context.productId, {
        context: context
      });
    }

    return matched;
  }

  function getValueCandidates(context) {
    var selectedValue = normalizeValue(context.selectedValue);
    var selectedLabel = normalizeValue(context.selectedLabel);
    var values = [];

    if (selectedValue) values.push(selectedValue);
    if (selectedLabel && selectedLabel !== selectedValue) values.push(selectedLabel);

    return values;
  }

  function productMatchesValue(product, normalizedValues) {
    var values = product.selectValues || [product.label];

    return values.some(function (value) {
      return normalizedValues.indexOf(normalizeValue(value)) !== -1;
    });
  }

  function findOneProductCandidate(source, context) {
    var brand = context.brand;
    var normalizedValues = getValueCandidates(context);

    if (!normalizedValues.length) return null;

    var candidates = (source.products || []).filter(function (product) {
      if (brand && product.brand && product.brand !== brand) {
        return false;
      }

      if (brand && !product.brand) {
        return false;
      }

      return productMatchesValue(product, normalizedValues);
    });

    if (candidates.length === 1) {
      return candidates[0];
    }

    if (candidates.length > 1) {
      console.error('[cp_tpl.cjm] Найдено несколько продуктов для одного выбора. Уточни продукт через productIdMap, data-cp-product-id или явный productId в cjm.initButton.', {
        source: source.name,
        context: context,
        candidates: candidates
      });
    }

    return null;
  }

  function matchByBrandAndValue(context, configOrProducts) {
    var sources = getProductSources(configOrProducts);
    var matched = null;

    sources.some(function (source) {
      matched = findOneProductCandidate(source, context);
      return Boolean(matched);
    });

    return matched;
  }

  function resolveProductByContext(context, configOrProducts) {
    if (context.productId) {
      return matchByProductId(context, configOrProducts);
    }

    return matchByBrandAndValue(context, configOrProducts);
  }

  function resolveProduct(select, configOrProducts) {
    return resolveProductByContext(getSelectContext(select, configOrProducts), configOrProducts);
  }

  function getOrCreateHiddenInput(form, name) {
    var input = form.querySelector('input[name="' + name + '"]');

    if (input) return input;

    input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.tabIndex = -1;

    var inputsBox = form.querySelector('.t-form__inputsbox') || form;
    inputsBox.appendChild(input);

    return input;
  }

  function setVal(element, value) {
    if (element) {
      element.value = value == null ? '' : value;
    }
  }

  function fillAnonymousForm(select, product, config) {
    var form = select.closest('form');

    if (!form || !product) return;

    var createHiddenFields = config.createHiddenFields !== false;

    var serviceTypeKey = createHiddenFields
      ? getOrCreateHiddenInput(form, 'serviceTypeKey')
      : form.querySelector('input[name="serviceTypeKey"]');

    var productKitCode = createHiddenFields
      ? getOrCreateHiddenInput(form, 'productKitCode')
      : form.querySelector('input[name="productKitCode"]');

    var tariffUuid = createHiddenFields
      ? getOrCreateHiddenInput(form, 'tariffUuid')
      : form.querySelector('input[name="tariffUuid"]');

    var cjmProductId = createHiddenFields
      ? getOrCreateHiddenInput(form, config.productIdFieldName || 'cjmProductId')
      : form.querySelector('input[name="' + (config.productIdFieldName || 'cjmProductId') + '"]');

    setVal(serviceTypeKey, product.selectedStk);
    setVal(productKitCode, product.productKitCode);
    setVal(tariffUuid, product.kitTariffUuid);
    setVal(cjmProductId, product.id);

    if (cjmProductId && cjmProductId.dataset) {
      cjmProductId.dataset.cpTplCjmProductSource = 'auto';
    }

    if (typeof config.onFillForm === 'function') {
      config.onFillForm(form, product, select);
    }
  }

  function getUtmMarks(extraParams) {
    if (typeof window.buildUtmMarks === 'function') {
      return window.buildUtmMarks(extraParams || {});
    }

    return location.search.slice(1);
  }

  function initConsultationButton(options) {
    options = options || {};

    if (!options.product || !options.selector) return;

    window.easyPaymentFlow.initConsultationButton({
      selector: options.selector,
      analyticsData: options.analyticsData || {
        blockName: options.blockName || options.selector
      },
      productConfigId: options.product.id,
      utmMarks: getUtmMarks(options.extraParams),
      comment: getCjmComment(options)
    });
  }

  function initAuthButton(select, product, config) {
    if (!product) return;

    var name = select.name;
    var selector = config.getAuthButtonSelector
      ? config.getAuthButtonSelector(select, product)
      : '.' + name + '-btn';

    initConsultationButton({
      selector: selector,
      product: product,
      blockName: name,
      extraParams: config.extraParams,
      comment: config.comment
    });
  }

  function getSelectMode(select, context, config) {
    var name = select.name || '';
    var rawMode = normalizeValue(context.mode);

    if (rawMode === 'auth' || rawMode === 'authorized') return 'auth';
    if (rawMode === 'anonymous' || rawMode === 'unauth') return 'anonymous';

    if (name.indexOf(config.authPrefix) === 0) return 'auth';
    if (name.indexOf(config.anonymousPrefix) === 0) return 'anonymous';

    if (context.brand || context.productId) return 'anonymous';

    return '';
  }

  function shouldHandleSelect(select, context, config) {
    if (!select || select.tagName !== 'SELECT') return false;

    if (config.selectSelector && select.matches(config.selectSelector)) {
      return true;
    }

    return Boolean(getSelectMode(select, context, config));
  }

  function handleSelectChangeNow(select, config) {
    applyProductIdMapToSelect(select, config);

    var context = getSelectContext(select, config);

    if (!shouldHandleSelect(select, context, config)) return;

    // Empty value is a normal placeholder state. Do not try to resolve a CJM
    // product until the select has a real value, unless productId is explicit.
    if (!context.productId && !normalizeValue(context.selectedValue)) return;

    var product = resolveProductByContext(context, config);

    if (!product) {
      console.warn('[cp_tpl.cjm] Продукт не найден для select:', select, {
        context: context
      });
      return;
    }

    var mode = getSelectMode(select, context, config);

    if (mode === 'anonymous') {
      fillAnonymousForm(select, product, config);
    }

    if (mode === 'auth') {
      initAuthButton(select, product, config);
    }
  }

  function handleSelectChange(event, config) {
    var select = event.target;
    var resolveDelay = typeof config.resolveDelay === 'number' ? config.resolveDelay : 0;

    if (!select || select.tagName !== 'SELECT') return;

    window.setTimeout(function () {
      handleSelectChangeNow(select, config);
    }, resolveDelay);
  }

  function normalizeButtonConfig(buttonConfig) {
    if (typeof buttonConfig === 'string') {
      return {
        selector: buttonConfig
      };
    }

    return buttonConfig || {};
  }

  function initConfiguredButton(buttonConfig, config) {
    buttonConfig = normalizeButtonConfig(buttonConfig);

    var element = document.querySelector(buttonConfig.selector);

    var context = {
      brand: buttonConfig.brand,
      productId: buttonConfig.productId,
      selectedValue: buttonConfig.value || buttonConfig.selectedValue,
      selectedLabel: buttonConfig.label || buttonConfig.selectedLabel
    };

    if (element) {
      context = Object.assign(getElementContext(element, config), cleanContext(context));
    }

    var product = buttonConfig.product || resolveProductByContext(context, config);

    if (!product) {
      console.warn('[cp_tpl.cjm] Продукт не найден для кнопки:', buttonConfig);
      return;
    }

    initConsultationButton({
      selector: buttonConfig.selector,
      product: product,
      analyticsData: buttonConfig.analyticsData,
      blockName: buttonConfig.blockName,
      extraParams: buttonConfig.extraParams || config.extraParams,
      comment: buttonConfig.comment || config.comment
    });
  }

  function cleanContext(context) {
    var result = {};

    Object.keys(context || {}).forEach(function (key) {
      if (hasValue(context[key])) result[key] = context[key];
    });

    return result;
  }

  function initDataButtons(config) {
    var selector = config.buttonSelector || '[data-cp-cjm-button], [data-cp-product-id][data-cp-button], [data-cp-product-id].cp-cjm-button';

    document.querySelectorAll(selector).forEach(function (element) {
      var context = getElementContext(element, config);
      var product = resolveProductByContext(context, config);

      if (!product) {
        console.warn('[cp_tpl.cjm] Продукт не найден для data-кнопки:', element);
        return;
      }

      var uniqueClass = element.getAttribute('data-cp-cjm-generated-class');

      if (!uniqueClass) {
        uniqueClass = 'cp-cjm-button-' + Math.random().toString(36).slice(2);
        element.classList.add(uniqueClass);
        element.setAttribute('data-cp-cjm-generated-class', uniqueClass);
      }

      initConsultationButton({
        selector: '.' + uniqueClass,
        product: product,
        blockName: element.getAttribute('data-cp-block-name') || uniqueClass,
        extraParams: config.extraParams,
        comment: element.getAttribute('data-cp-comment') || config.comment
      });
    });
  }

  cp.cjm.addProducts = function (products, config) {
    products = Array.isArray(products) ? products : [];
    config = config || {};

    warnDuplicateProductIds(products, 'cjm.addProducts', config);

    cp.cjm.pageProducts = cp.cjm.pageProducts.concat(products);
  };

  cp.cjm.validateProducts = function (products, config) {
    warnDuplicateProductIds(products || [], 'cjm.validateProducts', config || {});
  };

  cp.cjm.initButton = function (buttonConfig) {
    waitForEasyPaymentFlow(function () {
      initConfiguredButton(buttonConfig, {
        products: buttonConfig && buttonConfig.products,
        extraParams: buttonConfig && buttonConfig.extraParams,
        comment: buttonConfig && buttonConfig.comment,
        productIdFieldName: buttonConfig && buttonConfig.productIdFieldName
      });
    });
  };

  cp.cjm.init = function (config) {
    config = config || {};

    config.authPrefix = config.authPrefix || 'auth';
    config.anonymousPrefix = config.anonymousPrefix || 'unauth';

    if (Array.isArray(config.products)) {
      warnDuplicateProductIds(config.products, 'cjm.init products', config);
    }

    waitForEasyPaymentFlow(function () {
      window.easyPaymentFlow.initProductConfigurations(getProductConfigurations(config));

      if (!cp.cjm._changeHandlerBound) {
        cp.cjm._changeHandlerBound = true;

        document.addEventListener('change', function (event) {
          handleSelectChange(event, config);
        });
      }

      if (config.initCurrentValues !== false) {
        onReady(function () {
          document.querySelectorAll(config.scanSelector || 'select').forEach(function (select) {
            handleSelectChange({ target: select }, config);
          });
        });
      }

      if (Array.isArray(config.buttons)) {
        config.buttons.forEach(function (buttonConfig) {
          initConfiguredButton(buttonConfig, config);
        });
      }

      if (config.scanButtons !== false) {
        onReady(function () {
          initDataButtons(config);
        });
      }
    });
  };

  cp.cjm.resolveProduct = resolveProduct;
  cp.cjm.getProductConfigurations = getProductConfigurations;

})(window, document);

(function (window, document) {
  'use strict';

  var cp = window.cp_tpl = window.cp_tpl || {};
  var currentHook = null; // До первого ответа проверки авторизации ничего не показываем.
  var repeatDays;
  var delaySeconds;
  var shown = false;
  var bound = false;
  var startedAt = Date.now();

  function pageAgeMs() {
    return window.performance && typeof window.performance.now === 'function'
      ? window.performance.now() : Date.now() - startedAt;
  }

  function findPopup(hook) {
    var popups = document.querySelectorAll('.t-popup[data-tooltip-hook]');
    for (var i = 0; i < popups.length; i++) {
      if (popups[i].getAttribute('data-tooltip-hook') === hook) return popups[i];
    }
    return null;
  }

  function hasCookie(name) {
    return document.cookie.split(';').some(function (part) {
      part = part.trim();
      return part.indexOf(name + '=') === 0 && part.slice(name.length + 1) !== '';
    });
  }

  function onMouseOut(event) {
    if (window.isMobile || !currentHook || shown) return;
    if (event.relatedTarget || event.clientY > 10) return;
    if (pageAgeMs() < delaySeconds * 1000 || !document.body) return;
    if (!findPopup(currentHook)) return;

    var root = document.getElementById('allrecords');
    var cookieName = root && root.getAttribute('data-tilda-page-id');
    if (repeatDays > 0 && (!cookieName || hasCookie(cookieName))) return;

    var popupState = window.tPopupObj;
    if (!popupState || !Array.isArray(popupState.hookList) ||
        !Array.isArray(popupState.openPopUpList) ||
        popupState.hookList.indexOf(currentHook) === -1 ||
        popupState.openPopUpList.indexOf(currentHook) !== -1) return;

    var link = document.createElement('a');
    link.href = currentHook;
    link.hidden = true;
    document.body.appendChild(link);
    try {
      link.click();
    } finally {
      link.remove();
    }

    // Не расходуем показ, если штатный обработчик Tilda не открыл попап.
    if (popupState.openPopUpList.indexOf(currentHook) === -1) return;
    shown = true;
    if (repeatDays > 0) {
      var expires = new Date(Date.now() + repeatDays * 86400000).toUTCString();
      document.cookie = cookieName + '=t724cookie; expires=' + expires + '; path=/';
    }
  }

  // Штатные T723 для этих попапов должны быть отключены в редакторе.
  cp.exitPopupFlow = function (user, options) {
    options = options || {};
    var hooks = Object.assign({ guest: '#exit', auth: '#exit-auth' }, options.hooks);
    var nextRepeatDays = options.repeatDays === undefined ? 1 : Number(options.repeatDays);
    var nextDelaySeconds = options.activationDelaySeconds === undefined
      ? 15 : Number(options.activationDelaySeconds);
    if (!Number.isFinite(nextRepeatDays) || nextRepeatDays < 0 ||
        !Number.isFinite(nextDelaySeconds) || nextDelaySeconds < 0 ||
        !Number.isFinite(nextRepeatDays * 86400000) ||
        !Number.isFinite(new Date(Date.now() + nextRepeatDays * 86400000).getTime()) ||
        !Number.isFinite(nextDelaySeconds * 1000)) {
      throw new Error('Exit popup: repeatDays and activationDelaySeconds must be non-negative numbers within the supported range');
    }
    if (typeof hooks.guest !== 'string' || !/^#\S+$/.test(hooks.guest) ||
        typeof hooks.auth !== 'string' || !/^#\S+$/.test(hooks.auth)) {
      throw new Error('Exit popup: hooks.guest and hooks.auth must be non-empty hash links');
    }

    // Сохраняем настройки только после полной валидации.
    repeatDays = nextRepeatDays;
    delaySeconds = nextDelaySeconds;
    currentHook = user ? hooks.auth : hooks.guest;
    if (!bound) {
      document.addEventListener('mouseout', onMouseOut);
      bound = true;
    }

    var inactiveHook = user ? hooks.guest : hooks.auth;
    var popupState = window.tPopupObj;
    if (inactiveHook === currentHook || !popupState ||
        !Array.isArray(popupState.openPopUpList) ||
        popupState.openPopUpList.indexOf(inactiveHook) === -1) return;
    var inactivePopup = findPopup(inactiveHook);
    var closeButton = inactivePopup && inactivePopup.querySelector('.t-popup__close-wrapper');
    if (closeButton) closeButton.click();
  };

})(window, document);

// Zone JS для t1093
function waitForZoneJs(timeout = 60000, interval = 10) {
  return new Promise((resolve) => {
    const start = Date.now();

    const checkZone = () => {
      if (typeof window.Zone !== 'undefined' && window.Zone.current) {
        resolve(true);
        return;
      }

      if (Date.now() - start >= timeout) {
        resolve(false);
        return;
      }

      setTimeout(checkZone, interval);
    };

    checkZone();
  });
}

// Использование
waitForZoneJs().then((zoneReady) => {
  if (!zoneReady) {
    console.warn('Zone.js не был найден за 60 секунд');
    return;
  }

  console.log('Zone.js инициализирован');

  document.addEventListener('click', (event) => {
    event.stopImmediatePropagation();
  });
});


// UTM -> Для ссылок

(() => {
  const skip = a => {
    const href = a.getAttribute('href');
    if (!href || /^(#|mailto:|tel:|javascript:)/i.test(href)) return true;
    const u = new URL(href, location.href);
    return u.origin === location.origin && u.pathname === location.pathname && u.hash;
  };

  const patch = a => {
    if (skip(a)) return;
    a.dataset.hrefBase ||= a.getAttribute('href');
    const u = new URL(a.dataset.hrefBase, location.href);
    new URLSearchParams(location.search).forEach((v, k) => u.searchParams.set(k, v));
    a.href = u.toString();
  };

  const scan = root => {
    root.matches?.('a[href]') && patch(root);
    root.querySelectorAll?.('a[href]').forEach(patch);
  };

  let lastSearch = location.search;
  const onUrlChange = () => {
    if (location.search !== lastSearch) {
      lastSearch = location.search;
      scan(document);
    }
  };

  ['pushState', 'replaceState'].forEach(method => {
    const original = history[method];
    history[method] = function () {
      const result = original.apply(this, arguments);
      onUrlChange();
      return result;
    };
  });

  addEventListener('popstate', onUrlChange);

  const added = new Set();
  let raf = 0;

  const observer = new MutationObserver(mutations => {
    mutations.forEach(m =>
      m.addedNodes.forEach(n => n.nodeType === 1 && added.add(n))
    );

    if (!raf && added.size) {
      raf = requestAnimationFrame(() => {
        raf = 0;
        added.forEach(scan);
        added.clear();
      });
    }
  });

  const init = () => {
    scan(document);
    observer.observe(document.body, { childList: true, subtree: true });

    document.addEventListener('click', e => {
      const a = e.target.closest?.('a[href]');
      if (a) patch(a);
    }, true);
  };

  document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', init, { once: true })
    : init();
})();

/*
 * Tilda custom fields compatibility patch — 2026-12-16
 * Candidate workaround: excludes tildaspec-elemid from the native POST.
 * Load after Tilda scripts, or from the shared helpers.js / project head.
 * Preserves the native submit path and browser validation.
 * Changes server-side schema validation; test on a single page first.
 * Roll back: window.cpTildaCustomFieldsCompat.disable()
 */
(function (window, document) {
  'use strict';
  if (window.cpTildaCustomFieldsCompat) return;
  var enabled = true;
  var original = null;
  var wrapped = null;
  var timer = null;
  var attempts = 0;

  function install() {
    var api = window.tildaForm;
    if (!enabled || !api || typeof api.send !== 'function') return false;
    if (api.send === wrapped) return true;
    original = api.send;
    var send = original;
    wrapped = function () {
      var form = arguments[0];
      if (form && !form.querySelectorAll && form[0]) form = form[0];
      if (!enabled || !form || !form.querySelectorAll) return send.apply(this, arguments);
      var inputs = Array.prototype.slice.call(
        form.querySelectorAll('input[name="tildaspec-elemid"]')
      );
      var previous = inputs.map(function (input) {
        return { input: input, disabled: input.disabled };
      });
      // The current native send() serializes and sends synchronously.
      // Disabling avoids removing/reinserting nodes and triggering DOM observers.
      inputs.forEach(function (input) { input.disabled = true; });
      try {
        return send.apply(this, arguments);
      } finally {
        previous.forEach(function (item) { item.input.disabled = item.disabled; });
      }
    };
    api.send = wrapped;
    return true;
  }
  function stopWaiting() {
    if (timer !== null) { window.clearInterval(timer); timer = null; }
  }
  function start() {
    enabled = true;
    stopWaiting();
    if (install()) return;
    attempts = 0;
    timer = window.setInterval(function () {
      attempts += 1;
      if (install()) stopWaiting();
      else if (attempts >= 240) {
        stopWaiting();
        if (window.console) window.console.warn('[cpTildaCustomFieldsCompat] tildaForm.send was not loaded.');
      }
    }, 250);
  }
  window.cpTildaCustomFieldsCompat = {
    version: '0.1.0',
    enable: start,
    disable: function () {
      enabled = false;
      stopWaiting();
      if (window.tildaForm && window.tildaForm.send === wrapped) window.tildaForm.send = original;
    },
    status: function () {
      return {
        enabled: enabled,
        installed: !!(wrapped && window.tildaForm && window.tildaForm.send === wrapped),
        waiting: timer !== null
      };
    }
  };
  start();
})(window, document);
