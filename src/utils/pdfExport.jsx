// PDF导出 - 参考米酿/雪山PDF：每页背景+统一白色卡片+内容连续流动排版
// 不再有章节封面页，章节标题在白色卡片内部，内容溢出自动分页

import { jsPDF } from 'jspdf';

var TEMPLATE_STYLES = {
  professional: { gradient: 'linear-gradient(135deg, #4f46e5, #7c3aed, #4338ca)', primary: '#4f46e5', secondary: '#7c3aed', accent: '#6366f1' },
  ink_wash: { gradient: 'linear-gradient(135deg, #78716c, #b45609, #292524)', primary: '#78716c', secondary: '#b45609', accent: '#929a95' },
  palace_red: { gradient: 'linear-gradient(135deg, #991b1b, #ca8a04, #7f1d1d)', primary: '#991b1b', secondary: '#ca8a04', accent: '#dc2626' },
  celadon: { gradient: 'linear-gradient(135deg, #0f766e, #047857, #155e75)', primary: '#0f766e', secondary: '#047857', accent: '#14b8a6' },
  brocade: { gradient: 'linear-gradient(135deg, #6b21a8, #be185d, #581c87)', primary: '#6b21a8', secondary: '#be185d', accent: '#a855f7' },
  ink_gold: { gradient: 'linear-gradient(135deg, #171717, #d97706, #171717)', primary: '#d97706', secondary: '#1f1f1f', accent: '#f59e0b' },
  silk_dream: { gradient: 'linear-gradient(135deg, #db2777, #f472b6, #a854f7)', primary: '#db2777', secondary: '#a854f7', accent: '#f472b6' },
  tea_green: { gradient: 'linear-gradient(135deg, #156e03, #4d7c0f, #14532d)', primary: '#156e03', secondary: '#4d7c0f', accent: '#65a30d' },
  dark_tea: { gradient: 'linear-gradient(135deg, #924a0e, #9a3412, #44260e)', primary: '#924a0e', secondary: '#9a3412', accent: '#b45609' },
  blue_white: { gradient: 'linear-gradient(135deg, #1e40af, #38bdf8, #1e3a8a)', primary: '#1e40af', secondary: '#38bdf8', accent: '#3b82f6' },
  kiln_fire: { gradient: 'linear-gradient(135deg, #c2410c, #dc2626, #b45309)', primary: '#c2410c', secondary: '#dc2626', accent: '#ea580c' },
  aged_gold: { gradient: 'linear-gradient(135deg, #924a0e, #ca8a04, #78350f)', primary: '#924a0e', secondary: '#ca8a04', accent: '#e59d0b' },
  night_brew: { gradient: 'linear-gradient(135deg, #312e81, #2563eb, #1e1b4b)', primary: '#3730a3', secondary: '#2563eb', accent: '#6d5cfa' },
  spice_red: { gradient: 'linear-gradient(135deg, #dc2626, #f97316, #b91c1c)', primary: '#dc2626', secondary: '#f97316', accent: '#ef4444' },
  harvest_gold: { gradient: 'linear-gradient(135deg, #ca8a04, #d97706, #b45309)', primary: '#ca8a04', secondary: '#d97706', accent: '#e59d0b' },
  fresh_green: { gradient: 'linear-gradient(135deg, #16a34a, #34d399, #0d9488)', primary: '#16a34a', secondary: '#059669', accent: '#34d399' },
  mountain_mist: { gradient: 'linear-gradient(135deg, #334e68, #10b981, #1e293b)', primary: '#334e68', secondary: '#10b981', accent: '#64748b' },
  creative_orient: { gradient: 'linear-gradient(135deg, #b91c1c, #d97706, #991b1b)', primary: '#b91c1c', secondary: '#d97706', accent: '#dc2626' },
  fresh_modern: { gradient: 'linear-gradient(135deg, #059669, #14b8a6, #0891b2)', primary: '#059669', secondary: '#14b8a6', accent: '#10b981' },
  dark_luxury: { gradient: 'linear-gradient(135deg, #171717, #d97706, #171717)', primary: '#d97706', secondary: '#1f1f1f', accent: '#f59e0b' },
};

function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function cleanText(text) {
  if (!text) return '';
  var t = text;
  t = t.replace(/\*\*([^*]+)\*\*/g, '$1');
  t = t.replace(/\*([^*]+)\*/g, '$1');
  t = t.replace(/^#{1,6}\s*/gm, '');
  t = t.replace(/^\|[\s\-:|]+\|$/gm, '');
  t = t.replace(/\|\s*/g, '  ');
  t = t.replace(/ {3,}/g, '  ');
  t = t.replace(/——/g, '\uff0c');
  t = t.replace(/^\s*[-*]\s+/gm, '');
  t = t.replace(/^[>\|]\s*/gm, '');
  t = t.replace(/\n{3,}/g, '\n\n');
  t = t.split('\n').map(function(line) { return line.trim(); }).join('\n');
  return t.trim();
}

function extractProjectName(content) {
  if (!content.exec_summary) return '\u6570\u5b57\u8425\u9500\u65b9\u6848';
  var match = content.exec_summary.match(/"([^"]+)"\u5c55\u5f00/);
  return match ? match[1] : '\u6570\u5b57\u8425\u9500\u65b9\u6848';
}

var PW = 794;
var PH = 1123;
var CARD_LEFT = 22;
var CARD_TOP = 93;
var CARD_WIDTH = 750;
var CARD_HEIGHT = 1008;
var PAD_L = 60;
var PAD_R = 50;
var PAD_T = 30;
var PAD_B = 20;

function waitForImages(el) {
  var imgs = el.querySelectorAll('img');
  return Promise.all(Array.from(imgs).map(function(img) {
    if (img.complete) return Promise.resolve();
    return new Promise(function(r) { img.onload = r; img.onerror = r; });
  }));
}

function capturePage(html2canvas, element) {
  return html2canvas(element, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    width: PW,
    height: PH,
    windowWidth: PW,
    windowHeight: PH,
    scrollX: 0,
    scrollY: 0,
    logging: false,
  }).then(function(canvas) {
    return canvas.toDataURL('image/jpeg', 0.92);
  });
}

function bgLayer(bgImg, tpl, opacity) {
  var o = opacity || 0.5;
  var h = '';
  if (bgImg) {
    h += '<img src="' + bgImg + '" style="position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;" />';
    h += '<div style="position:absolute;top:0;left:0;width:100%;height:100%;background:' + tpl.gradient + ';opacity:' + o + ';"></div>';
  } else {
    h += '<div style="position:absolute;top:0;left:0;width:100%;height:100%;background:' + tpl.gradient + ';"></div>';
  }
  return h;
}

function pageNum(num) {
  if (!num) return '';
  return '<div style="position:absolute;bottom:8px;left:0;right:0;text-align:center;font-size:9px;color:rgba(255,255,255,0.5);font-family:Calibri,Arial,sans-serif;">' + num + '</div>';
}

// 构建一个带背景+白色卡片+页码的页面
function buildPage(tpl, bgImg, cardInner, pn) {
  var h = '<div style="position:relative;overflow:hidden;width:' + PW + 'px;height:' + PH + 'px;">';
  h += bgLayer(bgImg, tpl, 0.6);
  h += '<div style="position:absolute;left:' + CARD_LEFT + 'px;top:' + CARD_TOP + 'px;width:' + CARD_WIDTH + 'px;height:' + CARD_HEIGHT + 'px;background:white;z-index:1;overflow:hidden;">';
  h += '<div style="padding:' + PAD_T + 'px ' + PAD_R + 'px ' + PAD_B + 'px ' + PAD_L + 'px;">';
  h += cardInner;
  h += '</div></div>';
  h += pageNum(pn);
  h += '</div>';
  return h;
}

// 封面（无白色卡片）
function buildCover(tpl, projectName, bgImg) {
  var h = '<div style="position:relative;overflow:hidden;width:' + PW + 'px;height:' + PH + 'px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:white;">';
  h += bgLayer(bgImg, tpl, 0.4);
  h += '<div style="position:absolute;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.1);"></div>';
  h += '<div style="position:relative;z-index:1;padding:0 80px;">';
  h += '<h1 style="font-size:36px;font-weight:bold;margin-bottom:28px;color:white;text-shadow:0 2px 12px rgba(0,0,0,0.4);letter-spacing:2px;font-family:SimHei,Heiti SC,sans-serif;">' + esc(projectName) + '</h1>';
  h += '<div style="width:80px;height:3px;background:' + tpl.accent + ';margin:0 auto 28px;"></div>';
  h += '<p style="font-size:20px;color:rgba(255,255,255,0.92);margin-bottom:12px;font-family:SimHei,sans-serif;">\u5168\u94fe\u8def\u6570\u5b57\u8425\u9500\u65b9\u6848</p>';
  h += '<p style="font-size:14px;color:rgba(255,255,255,0.6);margin-top:50px;font-family:SimSun,serif;">\u5168\u56fd\u9ad8\u6821\u5546\u4e1a\u7cbe\u82f1\u6311\u6218\u8d5b \xb7 \u6570\u5b57\u8425\u9500\u8d5b\u9053</p>';
  h += '</div></div>';
  return h;
}

// 尾页
function buildEnding(tpl, projectName, bgImg, pn) {
  var h = '<div style="position:relative;overflow:hidden;width:' + PW + 'px;height:' + PH + 'px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:white;">';
  h += bgLayer(bgImg, tpl, 0.5);
  h += '<div style="position:absolute;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.1);"></div>';
  h += '<div style="position:relative;z-index:1;">';
  h += '<h2 style="font-size:32px;font-weight:bold;margin-bottom:20px;font-family:SimHei,sans-serif;">\u611f\u8c22\u89c2\u770b</h2>';
  h += '<div style="width:60px;height:3px;background:' + tpl.accent + ';margin:0 auto 24px;"></div>';
  h += '<p style="font-size:18px;opacity:0.9;margin-bottom:30px;font-family:SimSun,serif;">' + esc(projectName) + '</p>';
  h += '<p style="font-size:13px;opacity:0.6;font-family:SimSun,serif;">\u5168\u56fd\u9ad8\u6821\u5546\u4e1a\u7cbe\u82f1\u6311\u6218\u8d5b \xb7 \u6570\u5b57\u8425\u9500\u8d5b\u9053</p>';
  h += '</div></div>';
  return h;
}

// 构建章节内容HTML片段（卡片内部，不含外层page/card容器）
function buildSectionHtml(tpl, num, section, content, images) {
  var h = '';
  // 章标题
  h += '<div style="display:flex;align-items:center;margin-bottom:14px;padding-bottom:10px;border-bottom:2px solid ' + tpl.primary + ';">';
  h += '<div style="width:4px;height:22px;background:' + tpl.primary + ';margin-right:10px;border-radius:2px;"></div>';
  h += '<span style="font-size:16px;font-weight:bold;color:' + tpl.primary + ';font-family:SimHei,sans-serif;">\u7b2c' + num + '\u7ae0  ' + esc(section.title) + '</span>';
  h += '</div>';

  // 章节正文
  var sectionText = cleanText(content[section.id]);
  if (sectionText) {
    h += '<div style="color:#333;font-size:12px;line-height:2;text-align:justify;font-family:SimSun,serif;margin-bottom:10px;">' + esc(sectionText) + '</div>';
  }
  if (images[section.id]) {
    h += '<div style="text-align:center;margin:10px 0 6px;"><img src="' + images[section.id] + '" style="max-width:85%;height:180px;object-fit:cover;display:inline-block;" /><p style="font-size:9px;color:#333;margin:4px 0 0;font-family:SimHei,sans-serif;">\u56fe' + num + '-1 ' + esc(section.title) + '</p></div>';
  }

  // 子章节
  var figNum = 2;
  section.children.forEach(function(child, j) {
    var childText = cleanText(content[child.id]);
    if (!childText && !images[child.id]) return;
    h += '<h3 style="font-size:14px;font-weight:bold;color:' + tpl.primary + ';margin-top:14px;margin-bottom:6px;padding-left:8px;border-left:3px solid ' + tpl.accent + ';font-family:SimHei,sans-serif;">' + num + '.' + (j + 1) + ' ' + esc(child.title) + '</h3>';
    if (childText) {
      h += '<div style="color:#333;font-size:12px;line-height:2;text-align:justify;font-family:SimSun,serif;">' + esc(childText) + '</div>';
    }
    if (images[child.id]) {
      h += '<div style="text-align:center;margin:8px 0 4px;"><img src="' + images[child.id] + '" style="max-width:80%;height:160px;object-fit:cover;display:inline-block;" /><p style="font-size:9px;color:#333;margin:4px 0 0;font-family:SimHei,sans-serif;">\u56fe' + num + '-' + figNum + ' ' + esc(child.title) + '</p></div>';
      figNum++;
    }
  });

  return h;
}

export async function exportToPDF(content, outline, images, templateId, templateBgImage) {
  var html2canvas = (await import('html2canvas')).default;
  var tpl = TEMPLATE_STYLES[templateId] || TEMPLATE_STYLES.professional;
  var projectName = extractProjectName(content);

  var overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,0.5);backdrop-filter:blur(4px);display:flex;flex-direction:column;align-items:center;justify-content:center;color:white;font-family:-apple-system,BlinkMacSystemFont,sans-serif;';
  overlay.innerHTML = '<div style="width:40px;height:40px;border:3px solid rgba(255,255,255,0.3);border-top-color:white;border-radius:50%;animation:pdfSpin 0.8s linear infinite;margin-bottom:16px;"></div><div id="pdf-progress" style="font-size:16px;font-weight:500;">\u6b63\u5728\u751f\u6210PDF\uff0c\u8bf7\u7a0d\u5019...</div><style>@keyframes pdfSpin{to{transform:rotate(360deg)}}</style>';
  document.body.appendChild(overlay);

  // 渲染容器 - 用于测量内容高度
  var rc = document.createElement('div');
  rc.style.cssText = 'position:fixed;left:0;top:0;z-index:99998;width:' + PW + 'px;background:white;';
  document.body.appendChild(rc);

  // 卡片内容可用高度（减去padding）
  var cardContentHeight = CARD_HEIGHT - PAD_T - PAD_B;

  try {
    var pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'px',
      format: [PW, PH],
      hotfixes: ['px_scaling'],
    });

    var pn = 0; // 总页码
    var isFirstPage = true;

    // 辅助函数：渲染一个页面并添加到PDF
    async function addPageToPdf(pageHtml) {
      rc.innerHTML = pageHtml;
      await waitForImages(rc);
      await new Promise(function(r) { setTimeout(r, 200); });
      var imgData = await capturePage(html2canvas, rc.firstElementChild);
      if (isFirstPage) { isFirstPage = false; }
      else { pdf.addPage(); }
      pdf.addImage(imgData, 'JPEG', 0, 0, PW, PH);
    }

    // 1. 封面（无页码）
    await addPageToPdf(buildCover(tpl, projectName, templateBgImage));

    // 2. 目录（有页码）
    pn++;
    var tocInner = '<h2 style="font-size:22px;font-weight:bold;color:' + tpl.primary + ';margin-bottom:20px;padding-bottom:10px;border-bottom:2px solid ' + tpl.primary + ';font-family:FangSong,STFangsong,serif;letter-spacing:4px;">\u76ee \u5f55</h2>';
    var tocNum = 0;
    var totalSections = outline.filter(function(s) { return s.id !== 'cover' && s.id !== 'toc'; }).length;
    outline.forEach(function(section) {
      if (section.id === 'cover' || section.id === 'toc') return;
      tocNum++;
      tocInner += '<div style="margin-bottom:8px;"><span style="font-size:15px;font-weight:bold;color:' + tpl.primary + ';font-family:SimHei,sans-serif;">\u7b2c' + tocNum + '\u7ae0  ' + esc(section.title) + '</span></div>';
      section.children.forEach(function(child, j) {
        tocInner += '<div style="margin-left:36px;margin-bottom:3px;font-size:12px;color:#555;font-family:SimSun,serif;">' + tocNum + '.' + (j + 1) + '  ' + esc(child.title) + '</div>';
      });
      if (tocNum < totalSections) {
        tocInner += '<div style="height:1px;background:#e0e0e0;margin:6px 0;"></div>';
      }
    });
    await addPageToPdf(buildPage(tpl, templateBgImage, tocInner, pn));

    // 3. 所有章节内容 - 连续流动排版，自动分页
    // 把所有章节内容拼接成一个长HTML，然后用分页逻辑切割
    var allSectionsHtml = '';
    var sectionNum = 0;
    outline.forEach(function(section) {
      if (section.id === 'cover' || section.id === 'toc') return;
      sectionNum++;
      allSectionsHtml += buildSectionHtml(tpl, sectionNum, section, content, images);
    });

    // 把所有内容放入一个白色卡片中，测量高度，按卡片高度分页
    var measureDiv = document.createElement('div');
    measureDiv.style.cssText = 'position:fixed;left:-9999px;top:0;width:' + (CARD_WIDTH - PAD_L - PAD_R) + 'px;font-family:SimSun,serif;';
    measureDiv.innerHTML = allSectionsHtml;
    document.body.appendChild(measureDiv);

    await waitForImages(measureDiv);
    await new Promise(function(r) { setTimeout(r, 200); });

    var totalHeight = measureDiv.scrollHeight;
    document.body.removeChild(measureDiv);

    // 按卡片内容高度分页
    var pageContents = [];
    if (totalHeight <= cardContentHeight) {
      // 内容一页放得下
      pageContents.push(allSectionsHtml);
    } else {
      // 需要分页：把内容按子元素分割
      // 策略：将所有子元素逐个添加到测量容器，当高度超过卡片高度时截断
      var tempDiv = document.createElement('div');
      tempDiv.style.cssText = 'position:fixed;left:-9999px;top:0;width:' + (CARD_WIDTH - PAD_L - PAD_R) + 'px;font-family:SimSun,serif;';
      document.body.appendChild(tempDiv);

      // 创建一个隐藏容器来获取所有子元素
      var srcDiv = document.createElement('div');
      srcDiv.innerHTML = allSectionsHtml;
      var children = Array.from(srcDiv.childNodes);

      var currentPageHtml = '';
      var currentHeight = 0;

      for (var ci = 0; ci < children.length; ci++) {
        var child = children[ci];
        if (child.nodeType !== 1) continue; // 跳过文本节点

        var prevHtml = currentPageHtml;
        currentPageHtml += child.outerHTML;

        tempDiv.innerHTML = currentPageHtml;
        var newHeight = tempDiv.scrollHeight;

        if (newHeight > cardContentHeight && prevHtml) {
          // 当前内容超出了，把之前的内容作为一页
          pageContents.push(prevHtml);
          // 当前元素开始新的一页
          currentPageHtml = child.outerHTML;
          tempDiv.innerHTML = currentPageHtml;
        }
      }
      if (currentPageHtml) {
        pageContents.push(currentPageHtml);
      }
      document.body.removeChild(tempDiv);
    }

    // 渲染每一页
    for (var pi = 0; pi < pageContents.length; pi++) {
      pn++;
      var progressEl = document.getElementById('pdf-progress');
      if (progressEl) progressEl.textContent = '\u6b63\u5728\u751f\u6210PDF (' + (pi + 1) + '/' + pageContents.length + ')...';
      await addPageToPdf(buildPage(tpl, templateBgImage, pageContents[pi], pn));
    }

    // 4. 尾页
    pn++;
    await addPageToPdf(buildEnding(tpl, projectName, templateBgImage, pn));

    pdf.save(projectName + '_\u6570\u5b57\u8425\u9500\u65b9\u6848.pdf');
  } catch (err) {
    console.error('PDF export failed:', err);
    alert('PDF\u5bfc\u51fa\u5931\u8d25\uff1a' + (err.message || '\u8bf7\u91cd\u8bd5'));
  } finally {
    document.body.removeChild(rc);
    document.body.removeChild(overlay);
  }
}
