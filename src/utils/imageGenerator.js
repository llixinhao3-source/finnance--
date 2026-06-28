// 图片生成器 - 支持后端代理和前端直连两种模式
// GitHub Pages部署时自动使用前端直连模式

// 后端代理地址
const API_BASE_PROXY = 'http://localhost:8000/api/generate-image';
// grsai直连地址
const GRSAI_API_URL = 'https://grsai.dakka.com.cn/v1/draw/completions';
const GRSAI_RESULT_URL = 'https://grsai.dakka.com.cn/v1/draw/result';

// 章节对应的图片生成prompt模板 - 每个都高度差异化
const SECTION_PROMPTS = {
  exec_summary: 'aerial view of a modern Chinese city skyline at dawn with golden light, symbolizing new business opportunities and digital transformation, elegant and inspiring',
  project_overview: 'a beautifully designed brand strategy whiteboard with colorful sticky notes, mind maps and arrows on a wooden table, warm lighting, creative workspace',
  project_background: 'ancient Chinese silk embroidery workshop with master artisan working, soft natural light through traditional windows, cultural heritage atmosphere, cinematic',
  project_positioning: 'a compass rose on a vintage map with modern digital overlay, strategic positioning concept, blue and gold tones, professional business aesthetic',
  core_selling_point: 'a single brilliant diamond on a velvet cushion under spotlight, surrounded by subtle Chinese traditional patterns, luxury and uniqueness concept',
  project_objectives: 'mountain peak with flags planted at each summit, achievement and milestone metaphor, sunrise colors, ambitious business goals visualization',
  market_analysis: 'a magnifying glass over a detailed market data dashboard with Chinese city skyline, analytical and professional, blue tones',
  pest_analysis: 'four quadrant grid floating in 3D space showing government building, stock chart, diverse people group, and circuit board, PEST framework visualization',
  industry_analysis: 'upward trending growth chart made of Chinese traditional architectural elements, market expansion concept, warm professional colors',
  consumer_insight: 'diverse Chinese young consumers shopping in a trendy lifestyle store, modern retail atmosphere, warm natural lighting, lifestyle photography style',
  competitor_analysis: 'chess board mid-game with pieces in strategic positions, competitive strategy metaphor, dramatic lighting, business warfare concept',
  swot_analysis: 'a balanced four-panel window view showing calm ocean, stormy sea, sunrise, and lighthouse, SWOT metaphor, artistic and meaningful',
  target_audience: 'group of fashionable Chinese Gen-Z young people in a modern cafe setting, taking photos with phones, social media lifestyle, warm candid photography',
  user_persona: 'a detailed character profile card with avatar, demographic icons and lifestyle items laid out on a desk, user research aesthetic, clean flat lay',
  user_journey: 'a winding scenic path through Chinese garden with milestone markers along the way, journey mapping concept, serene and purposeful',
  consumption_scenarios: 'a Chinese woman in modern outfit accessorized with traditional embroidery silk scarf, standing in front of a contemporary art gallery, lifestyle fashion',
  product_strategy: 'a beautifully arranged product pyramid display with tiered luxury items, premium to entry level, retail visual merchandising, elegant lighting',
  product_matrix: 'a sophisticated product lineup arranged in a grid matrix on marble surface, varying sizes from delicate accessories to statement pieces, catalog style',
  pricing_strategy: 'golden balance scale weighing different priced luxury items, value perception concept, rich warm tones, business strategy aesthetic',
  usp_analysis: 'a single red origami crane standing out among white ones, uniqueness and differentiation concept, minimalist and powerful',
  marketing_strategy: 'a spider web of interconnected digital screens showing different social platforms, omnichannel marketing concept, modern tech aesthetic',
  overall_strategy: 'a strategic command center with multiple screens showing marketing analytics, blue holographic displays, futuristic business planning',
  content_strategy: 'a content creator desk with camera, laptop, mood board and Chinese traditional crafts, creative content production workspace, warm tones',
  social_media: 'a person holding a smartphone with Xiaohongshu and Douyin apps glowing, social media engagement concept, modern lifestyle photography',
  live_commerce: 'a professional livestream studio setup with Chinese artisan demonstrating craft on camera, ring lights and products displayed, e-commerce broadcast',
  digital_innovation: 'augmented reality hologram of traditional Chinese art floating above a smartphone, digital meets tradition concept, futuristic and beautiful',
  execution_plan: 'a detailed project timeline on a large wall calendar with color-coded milestones and team assignments, project management aesthetic',
  phased_plan: 'four seasons landscape panorama showing progression from spring planting to winter harvest, phased execution metaphor, Chinese landscape painting style',
  timeline_gantt: 'a professional Gantt chart projected on a glass board with colorful timeline bars, project scheduling visualization, clean corporate style',
  budget_allocation: 'a pie chart made of actual coins and bills arranged on a table, budget planning concept, financial management aesthetic, top-down view',
  kpi_metrics: 'a modern analytics dashboard on a large display screen showing growth metrics, KPI gauges and charts, data-driven business, dark mode interface',
  risk_management: 'a lighthouse standing strong against stormy waves, risk management and protection metaphor, dramatic and powerful, navy blue tones',
  risk_identification: 'a chess player contemplating next move with dark clouds looming, risk assessment metaphor, thoughtful and strategic atmosphere',
  risk_mitigation: 'a sturdy umbrella sheltering delicate Chinese porcelain from rain, protection and mitigation concept, elegant and reassuring',
  conclusion: 'a bright horizon with a path leading toward a modern Chinese city, future vision and growth metaphor, inspiring and optimistic, golden hour lighting',
};

/**
 * 将 Blob 转为 data URL
 */
function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * 检测后端是否可用
 */
async function isBackendAvailable() {
  try {
    const res = await fetch('http://localhost:8000/api/health', { signal: AbortSignal.timeout(2000) });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * 通过grsai直连模式生成图片（前端直接调用，用于GitHub Pages）
 */
async function generateImageDirect(prompt, size) {
  const apiKey = window.__GRSAI_KEY || '';
  if (!apiKey) throw new Error('no_api_key');

  // 提交生成任务
  const submitRes = await fetch(GRSAI_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
    body: JSON.stringify({ prompt, image_size: size, webHook: -1 }),
  });
  const submitData = await submitRes.json();
  const taskId = submitData.id || submitData.task_id || submitData.data?.id;
  if (!taskId) throw new Error('No task ID returned');

  // 轮询结果
  for (let i = 0; i < 60; i++) {
    await new Promise(r => setTimeout(r, 3000));
    const resultRes = await fetch(GRSAI_RESULT_URL + '?id=' + taskId, {
      headers: { 'Authorization': 'Bearer ' + apiKey },
    });
    const resultData = await resultRes.json();
    if (resultData.data && resultData.data[0] && resultData.data[0].url) {
      const imgUrl = resultData.data[0].url;
      const imgRes = await fetch(imgUrl);
      const blob = await imgRes.blob();
      return await blobToDataUrl(blob);
    }
  }
  throw new Error('Image generation timeout');
}

/**
 * 生成单个章节的唯一配图
 */
export async function generateSectionImage(prompt, size = 'landscape_4_3') {
  const uniqueId = Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  const uniquePrompt = `${prompt}, variation ${uniqueId}`;

  try {
    // 优先尝试后端代理
    const url = `${API_BASE_PROXY}?prompt=${encodeURIComponent(uniquePrompt)}&image_size=${size}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 180000);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (response.ok) {
      const blob = await response.blob();
      if (blob.type && blob.type.includes('json')) {
        const text = await blob.text();
        const errorData = JSON.parse(text);
        throw new Error(errorData.error || 'Image generation failed');
      }
      return await blobToDataUrl(blob);
    }
    throw new Error('Backend unavailable');
  } catch (proxyErr) {
    // 后端不可用，尝试直连
    try {
      return await generateImageDirect(uniquePrompt, size);
    } catch (directErr) {
      if (directErr.message === 'no_api_key') {
        console.warn('Image generation requires API key configuration');
      } else {
        console.error('Direct image generation failed:', directErr);
      }
      return null;
    }
  }
}

/**
 * 生成PPT全幅背景图（16:9宽屏，主题相关）
 * 参考金钩PPT：每页都有主题背景图贯穿全篇
 */
export async function generateBackgroundImage(keyword) {
  const prompt = `${keyword} digital marketing brand presentation background, elegant abstract landscape with warm atmospheric lighting, professional widescreen backdrop, subtle texture and depth, cinematic quality, no text no people`;
  try {
    const dataUrl = await generateSectionImage(prompt, 'landscape_16_9');
    return dataUrl;
  } catch (e) {
    console.error('Failed to generate background image:', e);
    return null;
  }
}

/**
 * 为所有章节批量生成配图，同时生成PPT背景图
 */
export async function generateAllImages(keyword, sectionIds, getTitle) {
  const results = {};
  const batchSize = 1; // gpt-image-2 每张需30-60秒，逐个生成避免过载

  // 其一：生成PPT全幅背景图（16:9宽屏，主题贯穿）
  try {
    const bgUrl = await generateBackgroundImage(keyword);
    if (bgUrl) results['_background'] = bgUrl;
  } catch (e) {
    console.error('Failed to generate background image:', e);
  }

  // 其二：逐个生成章节配图
  for (let i = 0; i < sectionIds.length; i += batchSize) {
    const batch = sectionIds.slice(i, i + batchSize);
    const promises = batch.map(async (id) => {
      const title = getTitle(id);
      const customPrompt = SECTION_PROMPTS[id];

      let prompt;
      if (customPrompt) {
        prompt = `${customPrompt}, ${keyword} themed digital marketing project`;
      } else {
        prompt = `${keyword} ${title} digital marketing, professional business illustration with unique design elements, high quality detailed artwork`;
      }

      try {
        const dataUrl = await generateSectionImage(prompt);
        return { id, url: dataUrl };
      } catch (e) {
        console.error(`Failed to generate image for ${id}:`, e);
        return { id, url: null };
      }
    });

    const batchResults = await Promise.all(promises);
    batchResults.forEach(({ id, url }) => {
      if (url) results[id] = url;
    });

    if (i + batchSize < sectionIds.length) {
      await new Promise((r) => setTimeout(r, 800));
    }
  }

  return results;
}
