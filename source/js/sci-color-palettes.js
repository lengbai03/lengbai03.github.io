(function () {
  'use strict';

  var PALETTES = {
    p1: {
      id: 'p1',
      name: '色卡 1 · 高辨识度多维定性色卡（13 色）',
      tag: 'Qualitative · 13 Swatches',
      colors: [
        '#EE7F31', '#DC2234', '#1F9A49', '#7F649D', '#0173B2',
        '#C7C428', '#79B549', '#4FA988', '#88554F', '#1C9D49',
        '#0176B2', '#E57661', '#CA79A6'
      ],
      names: [
        '琥珀暖橙', '朱砂绯红', '森林翠绿', '鸢尾暮紫', '科研深海蓝',
        '橄榄芥黄', '嫩叶草绿', '青瓷松石', '赭石赤褐', '翠竹绿*',
        '宝石海蓝*', '珊瑚砖粉', '蔷薇藕紫'
      ]
    },
    p2: {
      id: 'p2',
      name: '色卡 2 · 清新低侵略结构对照色卡（5 色）',
      tag: 'Pastel & Paired · 5 Swatches',
      colors: ['#FEBC78', '#94D5B2', '#74BF96', '#99CDFC', '#45A6FC'],
      names: ['暖杏蜜桃', '薄荷浅绿', '鼠尾草青绿', '晴空浅蓝', '蔚蓝主色']
    },
    p3: {
      id: 'p3',
      name: '色卡 3 · 全色相连续光谱色卡（8 色）',
      tag: 'Spectral & Ordered · 8 Swatches',
      colors: [
        '#CC247C', '#E95351', '#F7A24F', '#FBEB66',
        '#4EA660', '#79CAFB', '#5292F7', '#AA77E9'
      ],
      names: [
        '洋红品紫', '珊瑚朱红', '暖阳琥珀', '柠檬亮黄',
        '鲜叶翠绿', '冰川天青', '矢车菊蓝', '薰衣草紫'
      ]
    }
  };

  function hexToRgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function hexAlpha(hex, alpha) {
    var rgb = hexToRgb(hex);
    return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + alpha + ')';
  }

  function darkenHex(hex, factor) {
    var rgb = hexToRgb(hex);
    var r = Math.max(0, Math.round(rgb[0] * (1 - factor)));
    var g = Math.max(0, Math.round(rgb[1] * (1 - factor)));
    var b = Math.max(0, Math.round(rgb[2] * (1 - factor)));
    return '#' + [r, g, b].map(function (v) { return v.toString(16).padStart(2, '0'); }).join('');
  }

  function rgbToLab(hex) {
    var rgb = hexToRgb(hex);
    function lin(c) {
      c /= 255;
      return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    }
    var R = lin(rgb[0]), G = lin(rgb[1]), B = lin(rgb[2]);
    var X = (R * 0.4124564 + G * 0.3575761 + B * 0.1804375) / 0.95047;
    var Y = (R * 0.2126729 + G * 0.7151522 + B * 0.0721750) / 1.00000;
    var Z = (R * 0.0193339 + G * 0.1191920 + B * 0.9503041) / 1.08883;
    function f(t) { return t > 0.008856 ? Math.cbrt(t) : (7.787 * t) + 16 / 116; }
    var fx = f(X), fy = f(Y), fz = f(Z);
    var L = 116 * fy - 16;
    var a = 500 * (fx - fy);
    var b = 200 * (fy - fz);
    var C = Math.hypot(a, b);
    var h = (Math.atan2(b, a) * 180 / Math.PI + 360) % 360;
    return { L: +L.toFixed(1), C: +C.toFixed(1), h: +h.toFixed(0) };
  }

  function showToast(msg) {
    var toast = document.getElementById('sci-copy-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'sci-copy-toast';
      toast.className = 'sci-copy-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 1800);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('已复制 ' + (label || text));
      });
    } else {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showToast('已复制 ' + (label || text)); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  function renderSwatchStrips() {
    Object.keys(PALETTES).forEach(function (key) {
      var mount = document.getElementById('swatch-strip-' + key);
      if (!mount || mount.dataset.rendered === '1') return;
      mount.dataset.rendered = '1';
      var p = PALETTES[key];

      var header = document.createElement('div');
      header.className = 'sci-swatch-header';

      var titleWrap = document.createElement('div');
      titleWrap.className = 'sci-swatch-title-wrap';
      var titleEl = document.createElement('span');
      titleEl.className = 'sci-swatch-title';
      titleEl.textContent = p.name;
      var badgeEl = document.createElement('span');
      badgeEl.className = 'sci-swatch-badge';
      badgeEl.textContent = p.tag;
      titleWrap.appendChild(titleEl);
      titleWrap.appendChild(badgeEl);

      var actions = document.createElement('div');
      actions.className = 'sci-swatch-actions';

      var btnJs = document.createElement('button');
      btnJs.type = 'button';
      btnJs.className = 'sci-swatch-btn';
      btnJs.textContent = '复制 JS/Python 数组';
      btnJs.addEventListener('click', function () {
        var arrStr = "['" + p.colors.join("', '") + "']";
        copyText(arrStr, p.id.toUpperCase() + ' 色卡数组');
      });

      actions.appendChild(btnJs);
      header.appendChild(titleWrap);
      header.appendChild(actions);

      var grid = document.createElement('div');
      grid.className = 'sci-swatch-grid sci-swatch-grid--' + key;

      p.colors.forEach(function (hex, idx) {
        var lab = rgbToLab(hex);
        var item = document.createElement('button');
        item.type = 'button';
        item.className = 'sci-swatch-chip';
        item.title = '点击复制 ' + hex + '（L*=' + lab.L + ', C*=' + lab.C + ', h=' + lab.h + '°）';

        var colorBox = document.createElement('span');
        colorBox.className = 'sci-swatch-color';
        colorBox.style.backgroundColor = hex;
        colorBox.style.color = lab.L > 72 ? '#241c18' : '#ffffff';
        colorBox.textContent = '#' + (idx + 1);

        var meta = document.createElement('span');
        meta.className = 'sci-swatch-meta';

        var hexSpan = document.createElement('span');
        hexSpan.className = 'sci-swatch-hex';
        hexSpan.textContent = hex;

        var subSpan = document.createElement('span');
        subSpan.className = 'sci-swatch-sub';
        subSpan.textContent = p.names[idx] + ' · L*' + Math.round(lab.L);

        meta.appendChild(hexSpan);
        meta.appendChild(subSpan);
        item.appendChild(colorBox);
        item.appendChild(meta);

        item.addEventListener('click', function () {
          copyText(hex, hex + ' (' + p.names[idx] + ')');
        });
        grid.appendChild(item);
      });

      mount.appendChild(header);
      mount.appendChild(grid);
    });
  }

  function mulberry32(seed) {
    return function () {
      var t = seed += 0x6D2B79F5;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getThemeTokens(forcePaperWhite) {
    var isDark = !forcePaperWhite && document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      isDark: isDark,
      bg: forcePaperWhite ? '#ffffff' : 'transparent',
      exportBg: isDark ? '#261e1a' : '#ffffff',
      text: isDark ? '#efe3d8' : '#332720',
      subText: isDark ? '#bda899' : '#6e5a4d',
      axisLine: isDark ? 'rgba(239, 227, 216, 0.28)' : 'rgba(61, 46, 36, 0.28)',
      splitLine: isDark ? 'rgba(239, 227, 216, 0.09)' : 'rgba(61, 46, 36, 0.08)',
      tooltipBg: isDark ? 'rgba(34, 26, 22, 0.95)' : 'rgba(255, 253, 249, 0.96)',
      tooltipBorder: isDark ? 'rgba(255, 191, 163, 0.25)' : 'rgba(191, 83, 44, 0.22)',
      cardStroke: forcePaperWhite ? '#ffffff' : (isDark ? '#261e1a' : '#fffdf9'),
      whisker: isDark ? '#f2e6dc' : '#2c221d',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif"
    };
  }

  function baseToolbox(t, filename) {
    return {
      right: 8,
      top: 4,
      itemSize: 14,
      iconStyle: { borderColor: t.subText },
      emphasis: { iconStyle: { borderColor: t.text } },
      feature: {
        saveAsImage: {
          title: '导出 2x 高清 PNG',
          name: filename,
          pixelRatio: 2,
          backgroundColor: t.exportBg
        }
      }
    };
  }

  function baseTooltip(t, trigger) {
    return {
      trigger: trigger || 'axis',
      confine: true,
      backgroundColor: t.tooltipBg,
      borderColor: t.tooltipBorder,
      borderWidth: 1,
      textStyle: { color: t.text, fontSize: 12.5, fontFamily: t.fontFamily }
    };
  }

  var CHART_BUILDERS = {
    'chart-diag-polar': function (t) {
      function toPolarSeries(name, colors, symbol, symbolSize) {
        return {
          name: name,
          type: 'scatter',
          coordinateSystem: 'polar',
          symbol: symbol,
          symbolSize: symbolSize,
          data: colors.map(function (hex, idx) {
            var lab = rgbToLab(hex);
            return {
              value: [lab.C, lab.h, hex, lab.L, idx + 1],
              itemStyle: {
                color: hex,
                borderColor: t.isDark ? 'rgba(255,255,255,0.65)' : 'rgba(30,20,15,0.45)',
                borderWidth: 1.2
              }
            };
          })
        };
      }
      return {
        backgroundColor: t.bg,
        textStyle: { fontFamily: t.fontFamily, color: t.text },
        toolbox: baseToolbox(t, 'cielab-hue-chroma-wheel'),
        tooltip: Object.assign(baseTooltip(t, 'item'), {
          formatter: function (params) {
            var v = params.data.value;
            return '<b>' + params.seriesName + ' #' + v[4] + '</b><br/>' +
              '<span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:' + v[2] + ';margin-right:6px;"></span>' +
              '<code>' + v[2] + '</code><br/>' +
              '色相角 h°: <b>' + v[1] + '°</b><br/>' +
              '饱和色度 C*: <b>' + v[0] + '</b><br/>' +
              '感知明度 L*: <b>' + v[3] + '</b>';
          }
        }),
        legend: {
          top: 6,
          left: 'center',
          textStyle: { color: t.text, fontSize: 12 },
          itemWidth: 11,
          itemHeight: 11
        },
        polar: { center: ['50%', '56%'], radius: '68%' },
        angleAxis: {
          type: 'value',
          min: 0,
          max: 360,
          interval: 45,
          startAngle: 0,
          clockwise: false,
          axisLine: { lineStyle: { color: t.axisLine } },
          axisLabel: { color: t.subText, fontSize: 11, formatter: '{value}°' },
          splitLine: { lineStyle: { color: t.splitLine } }
        },
        radiusAxis: {
          min: 0,
          max: 85,
          interval: 25,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: t.subText, fontSize: 10 },
          splitLine: { lineStyle: { color: t.splitLine, type: 'dashed' } }
        },
        series: [
          toPolarSeries('色卡 1（定性 13 色）', PALETTES.p1.colors, 'circle', 13),
          toPolarSeries('色卡 2（柔和 5 色）', PALETTES.p2.colors, 'roundRect', 15),
          toPolarSeries('色卡 3（光谱 8 色）', PALETTES.p3.colors, 'diamond', 15)
        ]
      };
    },

    'chart-diag-lightness': function (t) {
      var xLabels = Array.from({ length: 13 }, function (_, i) { return '#' + (i + 1); });
      function makeLine(name, colors, lineColor, symbol) {
        return {
          name: name,
          type: 'line',
          symbol: symbol,
          symbolSize: 10,
          lineStyle: { width: 2, type: 'dashed', color: lineColor },
          data: colors.map(function (hex, idx) {
            var lab = rgbToLab(hex);
            return {
              value: lab.L,
              hex: hex,
              idx: idx + 1,
              itemStyle: {
                color: hex,
                borderColor: t.isDark ? '#ffffff' : '#2d221c',
                borderWidth: 1.2
              }
            };
          })
        };
      }
      var s1 = makeLine('色卡 1 (L*)', PALETTES.p1.colors, '#0173B2', 'circle');
      s1.markArea = {
        silent: true,
        data: [
          [{
            yAxis: 66,
            itemStyle: { color: t.isDark ? 'rgba(148, 213, 178, 0.08)' : 'rgba(148, 213, 178, 0.16)' },
            label: {
              show: true,
              position: 'insideTopRight',
              formatter: '柔和面填充舒适带 (L* 66–85)',
              color: t.subText,
              fontSize: 10.5
            }
          }, { yAxis: 85 }],
          [{
            yAxis: 85,
            itemStyle: { color: t.isDark ? 'rgba(251, 235, 102, 0.09)' : 'rgba(251, 235, 102, 0.20)' },
            label: {
              show: true,
              position: 'insideRight',
              formatter: '白底细线低对比警戒区 (L* > 85)',
              color: t.subText,
              fontSize: 10.5
            }
          }, { yAxis: 98 }]
        ]
      };

      return {
        backgroundColor: t.bg,
        textStyle: { fontFamily: t.fontFamily, color: t.text },
        toolbox: baseToolbox(t, 'cielab-lightness-profile'),
        tooltip: Object.assign(baseTooltip(t, 'item'), {
          formatter: function (p) {
            if (!p.data || !p.data.hex) return '';
            return '<b>' + p.seriesName + ' · 序号 #' + p.data.idx + '</b><br/>' +
              '<span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:' + p.data.hex + ';margin-right:6px;"></span>' +
              '<code>' + p.data.hex + '</code> · 明度 L* = <b>' + p.data.value + '</b>';
          }
        }),
        legend: {
          top: 6,
          left: 'center',
          textStyle: { color: t.text, fontSize: 12 }
        },
        grid: { top: 48, left: 14, right: 18, bottom: 14, containLabel: true },
        xAxis: {
          type: 'category',
          name: '色卡内序号',
          nameLocation: 'middle',
          nameGap: 24,
          nameTextStyle: { color: t.subText, fontSize: 11 },
          data: xLabels,
          axisLine: { lineStyle: { color: t.axisLine } },
          axisLabel: { color: t.subText, fontSize: 11 }
        },
        yAxis: {
          type: 'value',
          name: 'CIELAB 明度 L*',
          min: 35,
          max: 98,
          nameTextStyle: { color: t.subText, fontSize: 11 },
          axisLine: { show: false },
          axisLabel: { color: t.subText, fontSize: 11 },
          splitLine: { lineStyle: { color: t.splitLine } }
        },
        series: [
          s1,
          makeLine('色卡 2 (L*)', PALETTES.p2.colors, '#45A6FC', 'roundRect'),
          makeLine('色卡 3 (L*)', PALETTES.p3.colors, '#CC247C', 'diamond')
        ]
      };
    },

    'chart-p1-line': function (t) {
      var contexts = ['8K', '16K', '32K', '64K', '128K', '256K'];
      var oursMean = [86.4, 84.9, 82.8, 80.5, 78.2, 75.6];
      var oursLow = [84.9, 83.3, 81.0, 78.6, 76.1, 73.3];
      var oursBand = oursMean.map(function (v, i) { return +(2 * (v - oursLow[i])).toFixed(1); });

      var methods = [
        { name: 'Ours (Struct-Anchor)', color: '#DC2234', symbol: 'circle', width: 3.2, dash: 'solid', data: oursMean },
        { name: 'StructMem-Base', color: '#0173B2', symbol: 'rect', width: 2.3, dash: 'solid', data: [84.8, 82.1, 78.6, 74.9, 70.8, 66.4] },
        { name: 'LightMem', color: '#1F9A49', symbol: 'triangle', width: 2.2, dash: 'solid', data: [83.5, 80.4, 76.2, 71.5, 66.7, 61.9] },
        { name: 'Mem0-Graph', color: '#EE7F31', symbol: 'diamond', width: 2.1, dash: 'solid', data: [82.9, 79.0, 74.1, 68.4, 62.1, 55.8] },
        { name: 'HippoRAG-v2', color: '#7F649D', symbol: 'roundRect', width: 2.0, dash: 'dashed', data: [81.6, 77.5, 72.3, 66.2, 59.4, 52.7] },
        { name: 'Episodic-KV', color: '#4FA988', symbol: 'emptyCircle', width: 2.0, dash: 'dashed', data: [80.2, 75.8, 69.7, 63.0, 55.6, 48.3] },
        { name: 'Full-Context LLM', color: '#88554F', symbol: 'emptyTriangle', width: 1.9, dash: 'dotted', data: [85.6, 81.2, 72.4, 60.6, 47.9, 36.5] }
      ];

      var series = [
        {
          name: 'CI-Lower',
          type: 'line',
          data: oursLow,
          lineStyle: { opacity: 0 },
          symbol: 'none',
          stack: 'ours-ci',
          silent: true,
          tooltip: { show: false }
        },
        {
          name: 'Ours 95% CI',
          type: 'line',
          data: oursBand,
          lineStyle: { opacity: 0 },
          areaStyle: { color: hexAlpha('#DC2234', t.isDark ? 0.22 : 0.14) },
          symbol: 'none',
          stack: 'ours-ci',
          silent: true,
          tooltip: { show: false }
        }
      ];

      methods.forEach(function (m) {
        series.push({
          name: m.name,
          type: 'line',
          data: m.data,
          symbol: m.symbol,
          symbolSize: m.name.indexOf('Ours') === 0 ? 9 : 7.5,
          itemStyle: { color: m.color },
          lineStyle: { color: m.color, width: m.width, type: m.dash },
          emphasis: { focus: 'series' }
        });
      });

      return {
        backgroundColor: t.bg,
        textStyle: { fontFamily: t.fontFamily, color: t.text },
        toolbox: baseToolbox(t, 'palette1-multibaseline-line'),
        tooltip: Object.assign(baseTooltip(t, 'axis'), {
          valueFormatter: function (v) { return v.toFixed(1) + '%'; }
        }),
        legend: {
          type: 'scroll',
          top: 6,
          left: 12,
          right: 42,
          data: methods.map(function (m) { return m.name; }),
          textStyle: { color: t.text, fontSize: 12 }
        },
        grid: { top: 50, left: 16, right: 22, bottom: 18, containLabel: true },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          name: '流式历史对话长度 (Tokens)',
          nameLocation: 'middle',
          nameGap: 26,
          nameTextStyle: { color: t.subText, fontSize: 11.5 },
          data: contexts,
          axisLine: { lineStyle: { color: t.axisLine } },
          axisLabel: { color: t.subText, fontSize: 11.5 }
        },
        yAxis: {
          type: 'value',
          name: '多跳召回准确率 (%)',
          min: 30,
          max: 92,
          nameTextStyle: { color: t.subText, fontSize: 11.5 },
          axisLabel: { color: t.subText, fontSize: 11.5, formatter: '{value}%' },
          splitLine: { lineStyle: { color: t.splitLine } }
        },
        series: series
      };
    },

    'chart-p1-scatter': function (t) {
      var distinct11 = [
        { hex: '#0173B2', name: '时间锚定', cx: -6.2, cy: 5.4 },
        { hex: '#DC2234', name: '冲突覆写', cx: 6.4, cy: 5.8 },
        { hex: '#1F9A49', name: '前瞻意图', cx: -6.8, cy: -4.8 },
        { hex: '#EE7F31', name: '多跳桥接', cx: 6.2, cy: -5.2 },
        { hex: '#7F649D', name: '偏好归纳', cx: -0.5, cy: 6.8 },
        { hex: '#4FA988', name: '空间拓扑', cx: -2.6, cy: 0.8 },
        { hex: '#CA79A6', name: '人物关系', cx: 3.1, cy: 1.4 },
        { hex: '#C7C428', name: '工具调用', cx: -1.8, cy: -6.4 },
        { hex: '#79B549', name: '周期提醒', cx: -7.5, cy: 0.6 },
        { hex: '#E57661', name: '异常消解', cx: 7.4, cy: 0.4 },
        { hex: '#88554F', name: '冷门归档', cx: 2.2, cy: -3.2 }
      ];
      var rand = mulberry32(20261204);
      function gauss() {
        var u = 0, v = 0;
        while (u === 0) u = rand();
        while (v === 0) v = rand();
        return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
      }

      var series = distinct11.map(function (c) {
        var pts = [];
        for (var i = 0; i < 26; i++) {
          pts.push([+(c.cx + gauss() * 1.05).toFixed(2), +(c.cy + gauss() * 1.02).toFixed(2)]);
        }
        return {
          name: c.name,
          type: 'scatter',
          symbolSize: 8.5,
          itemStyle: {
            color: c.hex,
            opacity: 0.88,
            borderColor: t.isDark ? 'rgba(20,15,12,0.55)' : 'rgba(255,255,255,0.75)',
            borderWidth: 0.8
          },
          emphasis: { focus: 'series', scale: 1.35 },
          data: pts
        };
      });

      return {
        backgroundColor: t.bg,
        textStyle: { fontFamily: t.fontFamily, color: t.text },
        toolbox: baseToolbox(t, 'palette1-umap-11clusters'),
        tooltip: Object.assign(baseTooltip(t, 'item'), {
          formatter: function (p) {
            return '<b>' + p.seriesName + '</b><br/>UMAP-1: ' + p.value[0] + ' · UMAP-2: ' + p.value[1];
          }
        }),
        legend: {
          type: 'scroll',
          top: 6,
          left: 8,
          right: 36,
          itemWidth: 9,
          itemHeight: 9,
          textStyle: { color: t.text, fontSize: 11.5 }
        },
        grid: { top: 44, left: 12, right: 16, bottom: 16, containLabel: true },
        xAxis: {
          type: 'value',
          name: 'UMAP-1',
          nameLocation: 'middle',
          nameGap: 22,
          min: -11,
          max: 11,
          nameTextStyle: { color: t.subText, fontSize: 11 },
          axisLine: { lineStyle: { color: t.axisLine } },
          axisLabel: { color: t.subText, fontSize: 10.5 },
          splitLine: { lineStyle: { color: t.splitLine } }
        },
        yAxis: {
          type: 'value',
          name: 'UMAP-2',
          min: -10,
          max: 10,
          nameTextStyle: { color: t.subText, fontSize: 11 },
          axisLine: { lineStyle: { color: t.axisLine } },
          axisLabel: { color: t.subText, fontSize: 10.5 },
          splitLine: { lineStyle: { color: t.splitLine } }
        },
        series: series
      };
    },

    'chart-p1-sunburst': function (t) {
      var c = PALETTES.p1.colors;
      var outerSlices = [
        { value: 11, name: '单跳事实 #5', itemStyle: { color: c[4] } },
        { value: 9,  name: '跨轮指代 #11*', itemStyle: { color: c[10] } },
        { value: 8,  name: '时序定位 #8', itemStyle: { color: c[7] } },
        { value: 10, name: '事件触发 #3', itemStyle: { color: c[2] } },
        { value: 8,  name: '周期触发 #10*', itemStyle: { color: c[9] } },
        { value: 7,  name: '条件门控 #7', itemStyle: { color: c[6] } },
        { value: 6,  name: '延迟销账 #6', itemStyle: { color: c[5] } },
        { value: 10, name: '冲突覆写 #2', itemStyle: { color: c[1] } },
        { value: 8,  name: '多跳合成 #1', itemStyle: { color: c[0] } },
        { value: 7,  name: '反事实修正 #12', itemStyle: { color: c[11] } },
        { value: 6,  name: '画像演化 #4', itemStyle: { color: c[3] } },
        { value: 5,  name: '社交共现 #13', itemStyle: { color: c[12] } },
        { value: 5,  name: '冷门噪声 #9', itemStyle: { color: c[8] } }
      ];
      var innerGroups = [
        { value: 28, name: '检索族', itemStyle: { color: c[4] } },
        { value: 31, name: '前瞻族', itemStyle: { color: c[2] } },
        { value: 25, name: '更新族', itemStyle: { color: c[1] } },
        { value: 16, name: '长程族', itemStyle: { color: c[3] } }
      ];

      return {
        backgroundColor: t.bg,
        textStyle: { fontFamily: t.fontFamily, color: t.text },
        toolbox: baseToolbox(t, 'palette1-all13-nested-doughnut'),
        tooltip: Object.assign(baseTooltip(t, 'item'), {
          formatter: function (p) {
            return '<b>' + p.name + '</b><br/>色值: <code>' + p.color + '</code><br/>样本占比: <b>' + p.percent + '%</b>';
          }
        }),
        series: [
          {
            name: '四大评测域',
            type: 'pie',
            radius: ['18%', '40%'],
            center: ['50%', '53%'],
            label: {
              position: 'inner',
              fontSize: 11,
              fontWeight: 600,
              color: '#ffffff'
            },
            itemStyle: { borderColor: t.cardStroke, borderWidth: 2 },
            data: innerGroups
          },
          {
            name: '13 细分任务（全色卡映射）',
            type: 'pie',
            radius: ['45%', '70%'],
            center: ['50%', '53%'],
            itemStyle: { borderColor: t.cardStroke, borderWidth: 1.8, borderRadius: 4 },
            label: {
              color: t.text,
              fontSize: 10.5,
              formatter: '{b}'
            },
            labelLine: { length: 8, length2: 7, lineStyle: { color: t.axisLine } },
            data: outerSlices
          }
        ]
      };
    },

    'chart-p2-grouped-bar': function (t) {
      var datasets = ['LoCoMo', 'LongMemEval', 'MemoryAgentBench', 'ProMem-Bench'];
      var c = PALETTES.p2.colors;
      var specs = [
        { name: 'Vanilla RAG (基线)', color: c[0], means: [61.4, 58.2, 54.8, 52.5], errs: [1.9, 2.1, 2.0, 2.2] },
        { name: 'Flat-Mem (Lite)',    color: c[1], means: [66.8, 64.5, 61.2, 59.4], errs: [1.6, 1.8, 1.7, 1.9] },
        { name: 'Flat-Mem (Full)',    color: c[2], means: [71.2, 69.4, 66.5, 65.1], errs: [1.4, 1.5, 1.5, 1.6] },
        { name: 'Ours (Lite)',        color: c[3], means: [74.6, 73.8, 71.0, 72.4], errs: [1.3, 1.4, 1.3, 1.4] },
        { name: 'Ours (Full ★)',      color: c[4], means: [79.8, 78.9, 76.4, 78.6], errs: [1.1, 1.2, 1.1, 1.2] }
      ];

      var series = specs.map(function (s, idx) {
        return {
          name: s.name,
          type: 'bar',
          barGap: '16%',
          barCategoryGap: '28%',
          barMaxWidth: 26,
          itemStyle: {
            color: s.color,
            borderColor: darkenHex(s.color, 0.22),
            borderWidth: 1,
            borderRadius: [5, 5, 0, 0]
          },
          label: idx === 4 ? {
            show: true,
            position: 'top',
            distance: 10,
            formatter: '{c}',
            fontSize: 10.5,
            fontWeight: 700,
            color: t.text
          } : { show: false },
          data: s.means
        };
      });

      var errorData = [];
      datasets.forEach(function (_, catIdx) {
        specs.forEach(function (s, sIdx) {
          errorData.push([catIdx, s.means[catIdx] - s.errs[catIdx], s.means[catIdx] + s.errs[catIdx], sIdx]);
        });
      });

      series.push({
        name: '95% 置信区间',
        type: 'custom',
        silent: true,
        z: 10,
        renderItem: function (params, api) {
          var catIndex = api.value(0);
          var low = api.value(1);
          var high = api.value(2);
          var sIdx = api.value(3);
          var baseLayout = api.barLayout({
            count: specs.length,
            barGap: '16%',
            barCategoryGap: '28%',
            barMaxWidth: 26
          });
          var centerCoord = api.coord([catIndex, 0]);
          var x = centerCoord[0] + baseLayout[sIdx].offsetCenter;
          var yHigh = api.coord([catIndex, high])[1];
          var yLow = api.coord([catIndex, low])[1];
          var cap = Math.min(5, baseLayout[sIdx].width * 0.32);

          return {
            type: 'group',
            children: [
              {
                type: 'line',
                shape: { x1: x, y1: yHigh, x2: x, y2: yLow },
                style: { stroke: t.whisker, lineWidth: 1.25 }
              },
              {
                type: 'line',
                shape: { x1: x - cap, y1: yHigh, x2: x + cap, y2: yHigh },
                style: { stroke: t.whisker, lineWidth: 1.25 }
              },
              {
                type: 'line',
                shape: { x1: x - cap, y1: yLow, x2: x + cap, y2: yLow },
                style: { stroke: t.whisker, lineWidth: 1.25 }
              }
            ]
          };
        },
        data: errorData
      });

      return {
        backgroundColor: t.bg,
        textStyle: { fontFamily: t.fontFamily, color: t.text },
        toolbox: baseToolbox(t, 'palette2-grouped-bar-errorbar'),
        tooltip: Object.assign(baseTooltip(t, 'axis'), {
          axisPointer: { type: 'shadow' },
          formatter: function (params) {
            var title = '<b>' + params[0].axisValue + '</b><br/>';
            params.forEach(function (p) {
              if (p.seriesType !== 'bar') return;
              var err = specs[p.seriesIndex].errs[p.dataIndex];
              title += p.marker + p.seriesName + ': <b>' + p.value.toFixed(1) + '</b> ± ' + err.toFixed(1) + '%<br/>';
            });
            return title;
          }
        }),
        legend: {
          type: 'scroll',
          top: 6,
          left: 12,
          right: 40,
          data: specs.map(function (s) { return s.name; }),
          textStyle: { color: t.text, fontSize: 12 }
        },
        grid: { top: 50, left: 14, right: 18, bottom: 14, containLabel: true },
        xAxis: {
          type: 'category',
          data: datasets,
          axisLine: { lineStyle: { color: t.axisLine } },
          axisLabel: { color: t.text, fontSize: 12, fontWeight: 600 }
        },
        yAxis: {
          type: 'value',
          name: '综合评测得分 (%)',
          min: 40,
          max: 88,
          nameTextStyle: { color: t.subText, fontSize: 11.5 },
          axisLabel: { color: t.subText, fontSize: 11.5 },
          splitLine: { lineStyle: { color: t.splitLine } }
        },
        series: series
      };
    },

    'chart-p2-boxplot': function (t) {
      var c = PALETTES.p2.colors;
      var groups = ['Vanilla', 'Flat-Lite', 'Flat-Full', 'Ours-Lite', 'Ours-Full'];
      var boxStats = [
        [52.1, 56.4, 59.0, 61.8, 65.4],
        [58.8, 62.5, 65.1, 67.6, 70.9],
        [64.2, 67.8, 69.9, 72.1, 75.0],
        [68.9, 71.8, 73.7, 75.6, 78.2],
        [74.8, 77.2, 79.1, 80.7, 82.9]
      ];
      var rand = mulberry32(8848);
      var jitterPoints = [];
      boxStats.forEach(function (st, idx) {
        for (var k = 0; k < 14; k++) {
          var v = st[0] + (st[4] - st[0]) * (0.12 + 0.76 * rand());
          var dx = +((rand() - 0.5) * 16).toFixed(1);
          jitterPoints.push({
            value: [idx, +v.toFixed(1)],
            symbolOffset: [dx, 0],
            itemStyle: {
              color: darkenHex(c[idx], 0.22),
              opacity: 0.75
            }
          });
        }
      });

      return {
        backgroundColor: t.bg,
        textStyle: { fontFamily: t.fontFamily, color: t.text },
        toolbox: baseToolbox(t, 'palette2-boxplot-distribution'),
        tooltip: baseTooltip(t, 'item'),
        grid: { top: 38, left: 14, right: 16, bottom: 14, containLabel: true },
        xAxis: {
          type: 'category',
          data: groups,
          axisLine: { lineStyle: { color: t.axisLine } },
          axisLabel: { color: t.text, fontSize: 11 }
        },
        yAxis: {
          type: 'value',
          name: '多随机种子得分 (%)',
          min: 48,
          max: 86,
          nameTextStyle: { color: t.subText, fontSize: 11 },
          axisLabel: { color: t.subText, fontSize: 11 },
          splitLine: { lineStyle: { color: t.splitLine } }
        },
        series: [
          {
            name: '五数概括箱线',
            type: 'boxplot',
            boxWidth: [18, 34],
            data: boxStats.map(function (st, i) {
              return {
                value: st,
                itemStyle: {
                  color: hexAlpha(c[i], t.isDark ? 0.55 : 0.68),
                  borderColor: darkenHex(c[i], t.isDark ? 0.02 : 0.28),
                  borderWidth: 1.6
                }
              };
            }),
            tooltip: {
              formatter: function (p) {
                var raw = (p.data && p.data.value) ? p.data.value : p.value;
                var s = raw.length === 6 ? raw.slice(1) : raw;
                return '<b>' + p.name + '</b><br/>Max: ' + s[4] + '%<br/>Q3: ' + s[3] +
                  '%<br/>Median: <b>' + s[2] + '%</b><br/>Q1: ' + s[1] + '%<br/>Min: ' + s[0] + '%';
              }
            }
          },
          {
            name: '单次实验采样',
            type: 'scatter',
            symbolSize: 5.5,
            silent: true,
            data: jitterPoints
          }
        ]
      };
    },

    'chart-p2-radar': function (t) {
      var c = PALETTES.p2.colors;
      return {
        backgroundColor: t.bg,
        textStyle: { fontFamily: t.fontFamily, color: t.text },
        toolbox: baseToolbox(t, 'palette2-capability-radar'),
        tooltip: baseTooltip(t, 'item'),
        legend: {
          top: 6,
          left: 'center',
          itemWidth: 11,
          itemHeight: 11,
          textStyle: { color: t.text, fontSize: 11.5 }
        },
        radar: {
          center: ['50%', '57%'],
          radius: '62%',
          indicator: [
            { name: '精准检索', max: 100 },
            { name: '跨跳推理', max: 100 },
            { name: '冲突消解', max: 100 },
            { name: '前瞻触发', max: 100 },
            { name: '吞吐效率', max: 100 }
          ],
          axisName: { color: t.text, fontSize: 11.5 },
          splitArea: { show: false },
          splitLine: { lineStyle: { color: t.splitLine } },
          axisLine: { lineStyle: { color: t.axisLine } }
        },
        series: [
          {
            type: 'radar',
            symbolSize: 6,
            data: [
              {
                name: 'Vanilla (#FEBC78)',
                value: [72, 54, 48, 45, 86],
                itemStyle: { color: c[0] },
                lineStyle: { color: darkenHex(c[0], 0.12), width: 2 },
                areaStyle: { color: hexAlpha(c[0], 0.28) }
              },
              {
                name: 'Flat-Full (#74BF96)',
                value: [81, 70, 68, 64, 78],
                itemStyle: { color: c[2] },
                lineStyle: { color: darkenHex(c[2], 0.12), width: 2 },
                areaStyle: { color: hexAlpha(c[2], 0.26) }
              },
              {
                name: 'Ours-Full (#45A6FC)',
                value: [89, 86, 84, 85, 83],
                itemStyle: { color: c[4] },
                lineStyle: { color: c[4], width: 2.4 },
                areaStyle: { color: hexAlpha(c[4], 0.26) }
              }
            ]
          }
        ]
      };
    },

    'chart-p3-heatmap': function (t) {
      var spectralRamp = [
        '#AA77E9', '#5292F7', '#79CAFB', '#4EA660',
        '#FBEB66', '#F7A24F', '#E95351', '#CC247C'
      ];
      var layers = ['L1 词法', 'L2 局部', 'L3 指代', 'L4 实体', 'L5 事件', 'L6 时序', 'L7 冲突', 'L8 决策'];
      var heads = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7', 'H8'];
      var matrix = [
        [0.91, 0.74, 0.48, 0.31, 0.22, 0.18, 0.14, 0.12],
        [0.72, 0.88, 0.69, 0.46, 0.34, 0.25, 0.19, 0.16],
        [0.45, 0.67, 0.93, 0.76, 0.55, 0.39, 0.28, 0.22],
        [0.29, 0.44, 0.74, 0.89, 0.78, 0.58, 0.42, 0.31],
        [0.21, 0.32, 0.53, 0.79, 0.95, 0.81, 0.63, 0.49],
        [0.16, 0.24, 0.38, 0.57, 0.82, 0.92, 0.79, 0.64],
        [0.13, 0.19, 0.29, 0.43, 0.64, 0.80, 0.94, 0.85],
        [0.11, 0.15, 0.23, 0.34, 0.51, 0.68, 0.86, 0.97]
      ];
      var heatData = [];
      for (var y = 0; y < 8; y++) {
        for (var x = 0; x < 8; x++) {
          var val = matrix[y][x];
          var darkInk = (val >= 0.28 && val <= 0.80);
          heatData.push({
            value: [x, y, val],
            label: {
              color: darkInk ? '#1f1916' : '#ffffff',
              fontWeight: val > 0.82 ? 700 : 500
            }
          });
        }
      }

      return {
        backgroundColor: t.bg,
        textStyle: { fontFamily: t.fontFamily, color: t.text },
        toolbox: baseToolbox(t, 'palette3-spectral-heatmap'),
        tooltip: Object.assign(baseTooltip(t, 'item'), {
          formatter: function (p) {
            return '<b>' + layers[p.value[1]] + ' × ' + heads[p.value[0]] + '</b><br/>归一化互信息强度: <b>' + p.value[2].toFixed(2) + '</b>';
          }
        }),
        grid: { top: 24, left: 14, right: 68, bottom: 18, containLabel: true },
        xAxis: {
          type: 'category',
          data: heads,
          name: '注意力头 (Attention Heads)',
          nameLocation: 'middle',
          nameGap: 25,
          nameTextStyle: { color: t.subText, fontSize: 11.5 },
          splitArea: { show: false },
          axisLine: { lineStyle: { color: t.axisLine } },
          axisLabel: { color: t.text, fontSize: 11.5 }
        },
        yAxis: {
          type: 'category',
          data: layers,
          axisLine: { lineStyle: { color: t.axisLine } },
          axisLabel: { color: t.text, fontSize: 11.5 }
        },
        visualMap: {
          min: 0.10,
          max: 1.00,
          calculable: true,
          orient: 'vertical',
          right: 6,
          top: 'center',
          itemHeight: 170,
          itemWidth: 13,
          textStyle: { color: t.subText, fontSize: 11 },
          inRange: { color: spectralRamp }
        },
        series: [
          {
            name: '跨层耦合强度',
            type: 'heatmap',
            data: heatData,
            itemStyle: {
              borderColor: t.cardStroke,
              borderWidth: 2,
              borderRadius: 3
            },
            label: {
              show: true,
              fontSize: 11,
              formatter: function (p) { return p.value[2].toFixed(2); }
            },
            emphasis: {
              itemStyle: { shadowBlur: 8, shadowColor: 'rgba(0,0,0,0.28)' }
            }
          }
        ]
      };
    },

    'chart-p3-rose': function (t) {
      var c = PALETTES.p3.colors;
      var items = [
        { value: 34, name: '旧状态残留 #1', itemStyle: { color: c[0] } },
        { value: 29, name: '时间轴错位 #2', itemStyle: { color: c[1] } },
        { value: 25, name: '过早触发 #3',   itemStyle: { color: c[2] } },
        { value: 22, name: '证据截断 #4',   itemStyle: { color: c[3], borderColor: darkenHex(c[3], 0.25) } },
        { value: 19, name: '实体混淆 #5',   itemStyle: { color: c[4] } },
        { value: 17, name: '跨跳漏检 #6',   itemStyle: { color: c[5] } },
        { value: 15, name: '重复执行 #7',   itemStyle: { color: c[6] } },
        { value: 13, name: '格式越界 #8',   itemStyle: { color: c[7] } }
      ];

      return {
        backgroundColor: t.bg,
        textStyle: { fontFamily: t.fontFamily, color: t.text },
        toolbox: baseToolbox(t, 'palette3-nightingale-rose'),
        tooltip: Object.assign(baseTooltip(t, 'item'), {
          formatter: function (p) {
            return '<b>' + p.name + '</b><br/>色值: <code>' + p.color + '</code><br/>归因频次: <b>' + p.value + ' 例 (' + p.percent + '%)</b>';
          }
        }),
        series: [
          {
            name: '失效模式光谱玫瑰',
            type: 'pie',
            roseType: 'area',
            radius: ['18%', '68%'],
            center: ['50%', '53%'],
            itemStyle: {
              borderRadius: 6,
              borderColor: t.cardStroke,
              borderWidth: 2
            },
            label: {
              color: t.text,
              fontSize: 10.5
            },
            labelLine: { length: 7, length2: 7, lineStyle: { color: t.axisLine } },
            data: items
          }
        ]
      };
    },

    'chart-p3-stream': function (t) {
      var c = PALETTES.p3.colors;
      var steps = ['0k', '10k', '20k', '30k', '40k', '50k'];
      var bands = [
        { name: 'Stage-1 表层匹配', color: c[7], vals: [34, 24, 17, 12, 9,  7] },
        { name: 'Stage-2 局部窗口', color: c[6], vals: [24, 22, 18, 14, 11, 9] },
        { name: 'Stage-3 实体检索', color: c[5], vals: [16, 18, 17, 15, 13, 12] },
        { name: 'Stage-4 时序对齐', color: c[4], vals: [10, 13, 15, 16, 15, 14] },
        { name: 'Stage-5 证据聚合', color: c[3], vals: [7,  9,  12, 14, 15, 16] },
        { name: 'Stage-6 冲突校验', color: c[2], vals: [4,  6,  9,  12, 14, 15] },
        { name: 'Stage-7 多跳闭环', color: c[1], vals: [3,  5,  7,  10, 13, 15] },
        { name: 'Stage-8 前瞻规划', color: c[0], vals: [2,  3,  5,  7,  10, 12] }
      ];

      return {
        backgroundColor: t.bg,
        textStyle: { fontFamily: t.fontFamily, color: t.text },
        toolbox: baseToolbox(t, 'palette3-spectral-stacked-area'),
        tooltip: Object.assign(baseTooltip(t, 'axis'), {
          valueFormatter: function (v) { return v + '%'; }
        }),
        legend: {
          type: 'scroll',
          top: 6,
          left: 8,
          right: 36,
          itemWidth: 10,
          itemHeight: 10,
          textStyle: { color: t.text, fontSize: 11 }
        },
        grid: { top: 46, left: 12, right: 18, bottom: 16, containLabel: true },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          name: '训练步数 (Steps)',
          nameLocation: 'middle',
          nameGap: 23,
          nameTextStyle: { color: t.subText, fontSize: 11 },
          data: steps,
          axisLine: { lineStyle: { color: t.axisLine } },
          axisLabel: { color: t.subText, fontSize: 11 }
        },
        yAxis: {
          type: 'value',
          min: 0,
          max: 100,
          name: '推理行为占比 (%)',
          nameTextStyle: { color: t.subText, fontSize: 11 },
          axisLabel: { color: t.subText, fontSize: 11, formatter: '{value}%' },
          splitLine: { lineStyle: { color: t.splitLine } }
        },
        series: bands.map(function (b) {
          return {
            name: b.name,
            type: 'line',
            stack: 'total',
            smooth: 0.35,
            showSymbol: false,
            itemStyle: { color: b.color },
            lineStyle: { width: 1.1, color: darkenHex(b.color, 0.22) },
            areaStyle: { color: b.color, opacity: t.isDark ? 0.84 : 0.88 },
            emphasis: { focus: 'series' },
            data: b.vals
          };
        })
      };
    }
  };

  var instances = [];
  var forcePaperMode = false;

  function updateAllCharts() {
    instances.forEach(function (entry) {
      var tokens = getThemeTokens(forcePaperMode);
      entry.card.classList.toggle('is-paper-white', forcePaperMode);
      entry.chart.setOption(entry.builder(tokens), true);
    });
  }

  function initCharts() {
    if (typeof window.echarts === 'undefined') return;
    renderSwatchStrips();

    Object.keys(CHART_BUILDERS).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || el.dataset.inited === '1') return;
      el.dataset.inited = '1';

      var card = el.closest('.sci-chart-card') || el.parentElement;
      var chart = window.echarts.init(el, null, { renderer: 'canvas' });
      var builder = CHART_BUILDERS[id];
      chart.setOption(builder(getThemeTokens(forcePaperMode)));

      instances.push({ id: id, el: el, card: card, chart: chart, builder: builder });

      if (typeof ResizeObserver !== 'undefined') {
        var ro = new ResizeObserver(function () {
          chart.resize();
        });
        ro.observe(el);
      }
    });

    var paperToggleBtns = document.querySelectorAll('.js-sci-paper-toggle');
    paperToggleBtns.forEach(function (btn) {
      if (btn.dataset.bound === '1') return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', function () {
        forcePaperMode = !forcePaperMode;
        paperToggleBtns.forEach(function (b) {
          b.classList.toggle('is-active', forcePaperMode);
          b.textContent = forcePaperMode ? '当前：纯白论文底色（点击恢复跟随主题）' : '切换纯白论文底色预览';
        });
        updateAllCharts();
      });
    });
  }

  var observer = new MutationObserver(function () {
    if (!forcePaperMode && instances.length > 0) {
      updateAllCharts();
    }
  });

  function boot() {
    initCharts();
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
    window.addEventListener('resize', function () {
      instances.forEach(function (item) { item.chart.resize(); });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  document.addEventListener('pjax:complete', boot);
})();
