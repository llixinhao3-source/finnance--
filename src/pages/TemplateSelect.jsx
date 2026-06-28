import { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles, Loader2 } from 'lucide-react';
import { getThemeColor } from '../data/themeColors';

// 每种模板对应的图片生成prompt
const TEMPLATE_IMAGE_PROMPTS = {
  ink_wash: 'Chinese ink wash painting style, misty mountains and flowing water, traditional East Asian aesthetic with brush strokes, monochrome with subtle amber accents, artistic and elegant',
  palace_red: 'Chinese imperial palace architecture with red walls and golden roof details, traditional ornate patterns, majestic and dignified atmosphere',
  celadon: 'Chinese celadon porcelain with subtle jade green glaze, elegant crackle texture, minimalist aesthetic with natural light, refined and serene',
  brocade: 'Chinese silk brocade textile with intricate woven patterns, purple and rose gold threads, luxurious fabric texture, opulent and detailed',
  ink_gold: 'Chinese calligraphy ink on black background with golden accents, minimalist luxury aesthetic, seal stamp elements, premium and sophisticated',
  silk_dream: 'Chinese silk embroidery with delicate floral patterns, soft pink and purple silk threads, dreamy and romantic atmosphere, exquisite craftsmanship',
  tea_green: 'Chinese tea garden with fresh green tea leaves on misty mountain slopes, morning dew, natural and serene atmosphere, vibrant spring green',
  dark_tea: 'Aged Chinese dark tea with rich amber brew, traditional tea ceremony setting, warm earthy tones, antique tea vessels, deep and mellow',
  blue_white: 'Chinese blue and white porcelain with classic hand-painted floral patterns, Ming dynasty style, clean and elegant, cultural heritage',
  kiln_fire: 'Chinese ceramic kiln with glowing orange fire, pottery being fired, warm amber and red tones, traditional craftsmanship, passionate and intense',
  aged_gold: 'Chinese aged golden tea brew in traditional ceramic cup, warm amber and gold tones, vintage and precious atmosphere, heritage and timelessness',
  night_brew: 'Chinese rice wine brewing under starlit night sky, deep indigo and blue tones with golden highlights, mysterious and enchanting atmosphere',
  spice_red: 'Chinese spice market with vibrant red chili peppers and warm orange spices, rich and aromatic atmosphere, bold and energetic',
  harvest_gold: 'Chinese golden wheat field at harvest time, warm amber and gold tones, abundant and prosperous atmosphere, natural and wholesome',
  fresh_green: 'Fresh Chinese vegetables and herbs in a modern kitchen, vibrant emerald green, clean and healthy atmosphere, contemporary and natural',
  mountain_mist: 'Chinese misty mountain landscape with emerald green valleys, slate blue peaks, ethereal and peaceful atmosphere, nature and tranquility',
  creative_orient: 'Chinese traditional red lantern with golden tassels and modern design elements, bold red and amber, creative fusion of old and new',
  fresh_modern: 'Modern Chinese tea bar with minimalist design, teal and emerald green accents, clean lines and natural materials, contemporary lifestyle',
  dark_luxury: 'Chinese luxury product display on black background with golden lighting, premium and exclusive atmosphere, sophisticated and refined',
  professional: 'Modern business presentation with clean blue-purple gradient, professional and trustworthy atmosphere, data visualization elements',
};

// 根据主题关键词动态生成模板配色方案
function generateThemeTemplates(keyword, themeTitle) {
  const k = (keyword || '').toLowerCase();
  
  const stylePool = {
    非遗: [
      { id: 'ink_wash', name: '水墨丹青', gradient: 'from-stone-800 via-amber-800 to-stone-900', desc: '水墨留白，东方意境，适合非遗技艺类项目', features: ['水墨留白意境', '宣纸质感背景', '行楷标题字体', '传统纹样点缀'] },
      { id: 'palace_red', name: '宫墙朱红', gradient: 'from-red-800 via-yellow-700 to-red-950', desc: '朱红宫墙配金色点缀，庄重典雅，适合皇家/宫廷风格项目', features: ['朱红+金色配色', '宫廷纹样边框', '庄重大气排版', '瑞兽图腾装饰'] },
      { id: 'celadon', name: '青瓷雅韵', gradient: 'from-teal-700 via-emerald-600 to-cyan-800', desc: '温润如玉的青瓷色调，清雅内敛，适合陶瓷/茶文化项目', features: ['青瓷色主调', '冰裂纹纹理', '素雅极简排版', '自然肌理背景'] },
      { id: 'brocade', name: '锦绣华章', gradient: 'from-purple-800 via-rose-700 to-purple-950', desc: '织锦般华贵配色，繁复精美，适合刺绣/丝绸类项目', features: ['织锦纹样背景', '金色描边装饰', '华贵细腻排版', '丝线色彩体系'] },
      { id: 'ink_gold', name: '墨韵金辉', gradient: 'from-gray-900 via-amber-600 to-gray-900', desc: '黑底金字，高端沉稳，适合非遗收藏/高端定位项目', features: ['黑底金字对比', '简约奢华感', '印章元素点缀', '高端品质调性'] },
    ],
    刺绣: [
      { id: 'silk_dream', name: '丝语如梦', gradient: 'from-pink-600 via-rose-400 to-purple-700', desc: '丝线般的柔美渐变，温婉浪漫，适合苏绣/蜀绣项目', features: ['丝线渐变色彩', '花卉纹样装饰', '柔美曲线排版', '精致细节呈现'] },
      { id: 'brocade', name: '锦绣华章', gradient: 'from-purple-800 via-rose-700 to-purple-950', desc: '织锦般华贵配色，繁复精美，完美契合刺绣主题', features: ['织锦纹样背景', '金色描边装饰', '华贵细腻排版', '丝线色彩体系'] },
      { id: 'ink_wash', name: '水墨丹青', gradient: 'from-stone-800 via-amber-800 to-stone-900', desc: '水墨意境，东方美学，适合强调文化底蕴的刺绣项目', features: ['水墨留白意境', '宣纸质感背景', '行楷标题字体', '传统纹样点缀'] },
      { id: 'palace_red', name: '宫墙朱红', gradient: 'from-red-800 via-yellow-700 to-red-950', desc: '朱红宫墙配金色，庄重典雅，适合宫廷刺绣风格', features: ['朱红+金色配色', '宫廷纹样边框', '庄重大气排版', '瑞兽图腾装饰'] },
      { id: 'ink_gold', name: '墨韵金辉', gradient: 'from-gray-900 via-amber-600 to-gray-900', desc: '黑底金字，高端定制感，适合高端刺绣品牌', features: ['黑底金字对比', '简约奢华感', '印章元素点缀', '高端品质调性'] },
    ],
    茶: [
      { id: 'tea_green', name: '翠芽春晓', gradient: 'from-green-800 via-lime-600 to-green-900', desc: '嫩芽翠绿，生机盎然，适合茶叶/绿茶品牌推广', features: ['茶芽翠绿主色', '山雾留白意境', '自然肌理背景', '清新典雅排版'] },
      { id: 'dark_tea', name: '陈香古韵', gradient: 'from-amber-900 via-orange-800 to-stone-900', desc: '普洱般醇厚深沉，岁月感十足，适合黑茶/老茶品牌', features: ['深褐陈香色调', '茶汤纹理背景', '古朴印章装饰', '沉稳厚重排版'] },
      { id: 'celadon', name: '青瓷雅韵', gradient: 'from-teal-700 via-emerald-600 to-cyan-800', desc: '青瓷与茶的完美搭配，清雅脱俗，适合茶文化推广', features: ['青瓷色主调', '冰裂纹纹理', '素雅极简排版', '自然肌理背景'] },
      { id: 'ink_wash', name: '水墨丹青', gradient: 'from-stone-800 via-amber-800 to-stone-900', desc: '水墨茶道，禅意十足，适合茶道/茶修类项目', features: ['水墨留白意境', '宣纸质感背景', '行楷标题字体', '传统纹样点缀'] },
      { id: 'mountain_mist', name: '云山雾绕', gradient: 'from-slate-700 via-emerald-500 to-slate-800', desc: '高山云雾的空灵感，适合高山茶/有机茶项目', features: ['云雾渐变效果', '山峦剪影装饰', '空灵意境排版', '自然生态调性'] },
    ],
    陶瓷: [
      { id: 'celadon', name: '青瓷雅韵', gradient: 'from-teal-700 via-emerald-600 to-cyan-800', desc: '温润如玉的青瓷色，完美契合陶瓷主题', features: ['青瓷色主调', '冰裂纹纹理', '素雅极简排版', '自然肌理背景'] },
      { id: 'blue_white', name: '青花素韵', gradient: 'from-blue-800 via-sky-400 to-blue-900', desc: '青花瓷经典蓝白配色，雅致大方，最适合陶瓷类项目', features: ['青花蓝白配色', '缠枝纹样边框', '经典雅致排版', '瓷面光泽质感'] },
      { id: 'ink_wash', name: '水墨丹青', gradient: 'from-stone-800 via-amber-800 to-stone-900', desc: '水墨意境，适合强调陶瓷文化底蕴的项目', features: ['水墨留白意境', '宣纸质感背景', '行楷标题字体', '传统纹样点缀'] },
      { id: 'kiln_fire', name: '窑火流光', gradient: 'from-orange-700 via-red-600 to-amber-800', desc: '窑火般温暖炽热，适合强调烧制工艺的陶瓷项目', features: ['窑火渐变色彩', '釉面光泽质感', '温度感排版', '工艺流程视觉'] },
      { id: 'ink_gold', name: '墨韵金辉', gradient: 'from-gray-900 via-amber-600 to-gray-900', desc: '黑底金字，高端瓷器品牌首选', features: ['黑底金字对比', '简约奢华感', '印章元素点缀', '高端品质调性'] },
    ],
    酒: [
      { id: 'dark_tea', name: '陈酿流金', gradient: 'from-amber-900 via-yellow-600 to-amber-950', desc: '琥珀色酒液般的醇厚流金感，适合白酒/黄酒品牌', features: ['琥珀流金色调', '酒液纹理背景', '古朴印章装饰', '沉稳厚重排版'] },
      { id: 'palace_red', name: '宫墙朱红', gradient: 'from-red-800 via-yellow-700 to-red-950', desc: '朱红金配色，国宴级庄重感，适合高端酒类', features: ['朱红+金色配色', '宫廷纹样边框', '庄重大气排版', '瑞兽图腾装饰'] },
      { id: 'ink_wash', name: '水墨丹青', gradient: 'from-stone-800 via-amber-800 to-stone-900', desc: '水墨意境，适合强调酿酒文化传承的项目', features: ['水墨留白意境', '宣纸质感背景', '行楷标题字体', '传统纹样点缀'] },
      { id: 'night_brew', name: '夜酿星辉', gradient: 'from-indigo-900 via-blue-600 to-indigo-950', desc: '深邃夜色配星光点缀，适合精酿/夜场酒类品牌', features: ['深蓝夜色基调', '星光点缀装饰', '现代感排版', '微醺氛围营造'] },
      { id: 'ink_gold', name: '墨韵金辉', gradient: 'from-gray-900 via-amber-600 to-gray-900', desc: '黑底金字，顶级白酒品牌首选', features: ['黑底金字对比', '简约奢华感', '印章元素点缀', '高端品质调性'] },
    ],
    美食: [
      { id: 'spice_red', name: '辣色生香', gradient: 'from-red-600 via-orange-500 to-red-700', desc: '辣椒红配暖橙，食欲感拉满，适合辣味/川味美食', features: ['辣椒红主调', '食材纹理背景', '食欲感排版', '烟火气视觉'] },
      { id: 'harvest_gold', name: '麦浪金秋', gradient: 'from-yellow-600 via-amber-500 to-orange-600', desc: '丰收麦浪的金色，温暖踏实，适合面食/烘焙品牌', features: ['麦浪金色调', '谷物质感背景', '温暖亲和排版', '家常烟火调性'] },
      { id: 'palace_red', name: '宫墙朱红', gradient: 'from-red-800 via-yellow-700 to-red-950', desc: '朱红金配色，适合宫廷御膳/老字号美食', features: ['朱红+金色配色', '宫廷纹样边框', '庄重大气排版', '瑞兽图腾装饰'] },
      { id: 'dark_tea', name: '陈香古韵', gradient: 'from-amber-900 via-orange-800 to-stone-900', desc: '古法慢炖的沉淀感，适合传统工艺美食', features: ['深褐陈香色调', '古法工艺质感', '古朴印章装饰', '沉稳厚重排版'] },
      { id: 'fresh_green', name: '鲜翠欲滴', gradient: 'from-green-600 via-emerald-400 to-teal-600', desc: '新鲜翠绿，健康自然，适合有机/绿色食品', features: ['鲜绿健康色调', '自然生态背景', '清新活力排版', '有机认证视觉'] },
    ],
  };

  const keys = Object.keys(stylePool);
  let matchedKey = null;
  for (const key of keys) {
    if (k.includes(key)) {
      if (!matchedKey || key.length > matchedKey.length) matchedKey = key;
    }
  }

  if (matchedKey) return stylePool[matchedKey];

  return [
    { id: 'professional', name: '专业经典', gradient: 'from-indigo-600 via-purple-600 to-indigo-800', desc: '经典蓝紫配色，结构严谨，国赛提交首选', features: ['国赛标准结构', '专业分析模型', '数据表格丰富', '逻辑清晰严谨'] },
    { id: 'creative_orient', name: '东方创想', gradient: 'from-red-700 via-amber-600 to-red-900', desc: '东方美学配色，适合文化类和创新类项目', features: ['东方美学设计', '文化元素融入', '图文并茂呈现', '故事化叙事'] },
    { id: 'fresh_modern', name: '清新现代', gradient: 'from-emerald-600 via-teal-500 to-cyan-600', desc: '清新明快，适合消费品牌和年轻化项目', features: ['现代简约设计', '数据可视化', '年轻化调性', '答辩演示友好'] },
    { id: 'dark_luxury', name: '暗夜奢享', gradient: 'from-gray-900 via-amber-600 to-gray-900', desc: '黑底金字，高端品牌首选', features: ['黑底金字对比', '简约奢华感', '印章元素点缀', '高端品质调性'] },
    { id: 'ink_wash', name: '水墨丹青', gradient: 'from-stone-800 via-amber-800 to-stone-900', desc: '水墨留白，东方意境，适合传统文化类项目', features: ['水墨留白意境', '宣纸质感背景', '行楷标题字体', '传统纹样点缀'] },
  ];
}

export default function TemplateSelect({ answers, onSelect, onBack, initialTemplateId, themeColor }) {
  const tc = themeColor || getThemeColor('professional');
  const keyword = answers?.detectedKeyword || answers?.rawInput || '';
  const templates = generateThemeTemplates(keyword, answers?.themeTitle);
  const [selected, setSelected] = useState(initialTemplateId || templates[0]?.id || 'professional');
  const [bgImages, setBgImages] = useState({});        // { templateId: blobUrl }
  const [loadingSet, setLoadingSet] = useState(new Set()); // 正在加载的模板ID

  const selectedTpl = templates.find(t => t.id === selected) || templates[0];

  // 并行为每个模板生成主题背景图（gpt-image-2）
  // 使用缓存避免重复生成
  useEffect(() => {
    // 检查是否已有缓存的背景图
    const cacheKey = `tpl_bg_${keyword}`;
    try {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        // 检查缓存是否包含当前所有模板
        const hasAll = templates.every(t => parsed[t.id]);
        if (hasAll) {
          setBgImages(parsed);
          return; // 使用缓存，不重新生成
        }
      }
    } catch { /* 缓存读取失败，继续生成 */ }

    const generateAll = async () => {
      const promises = templates.map(async (tpl) => {
        const prompt = TEMPLATE_IMAGE_PROMPTS[tpl.id];
        if (!prompt) return;

        setLoadingSet(prev => new Set(prev).add(tpl.id));

        try {
          const uniqueId = Date.now() + '_' + tpl.id + '_' + Math.random().toString(36).slice(2, 6);
          const url = `http://localhost:8000/api/generate-image?prompt=${encodeURIComponent(`${prompt}, ${keyword} themed, variation ${uniqueId}`)}&image_size=landscape_16_9`;
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 180000);

          const resp = await fetch(url, { signal: controller.signal });
          clearTimeout(timeout);

          if (resp.ok) {
            const blob = await resp.blob();
            // 转为data URL用于缓存和显示
            const dataUrl = await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result);
              reader.onerror = () => resolve('');
              reader.readAsDataURL(blob);
            });
            if (dataUrl) {
              setBgImages(prev => {
                const next = { ...prev, [tpl.id]: dataUrl };
                // 缓存到sessionStorage
                try {
                  const cacheKey = `tpl_bg_${keyword}`;
                  sessionStorage.setItem(cacheKey, JSON.stringify(next));
                } catch { /* 缓存写入失败不影响使用 */ }
                return next;
              });
            }
          }
        } catch {
          // 生成失败，回退到渐变
        } finally {
          setLoadingSet(prev => {
            const next = new Set(prev);
            next.delete(tpl.id);
            return next;
          });
        }
      });

      await Promise.allSettled(promises);
    };
    generateAll();
  }, [keyword]);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#f5f5f7' }}>
      {/* Header - Apple navigation style */}
      <header className="sticky top-0 z-10" style={{ background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)' }}>
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <button onClick={onBack} className="flex items-center gap-2 transition-colors" style={{ color: '#86868b' }}
            onMouseEnter={e => e.currentTarget.style.color = '#1d1d1f'}
            onMouseLeave={e => e.currentTarget.style.color = '#86868b'}>
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">返回问答</span>
          </button>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: tc.primary }} />
            <span className="font-semibold text-sm" style={{ color: '#1d1d1f' }}>选择方案风格</span>
          </div>
          <div className="w-20" />
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto px-6 py-12">
        {/* Title Section - Apple large heading style */}
        <div className="text-center mb-12">
          <h1 className="font-bold mb-3" style={{ color: '#1d1d1f', fontSize: '2.5rem', letterSpacing: '-0.02em', lineHeight: 1.15 }}>
            为「{keyword || '你的项目'}」选择视觉风格
          </h1>
          <p className="text-lg" style={{ color: '#86868b' }}>
            {loadingSet.size > 0 ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                正在用 gpt-image-2 生成主题背景图（{templates.length - loadingSet.size}/{templates.length}）...
              </span>
            ) : (
              '以下风格根据你的项目主题智能推荐，选择最能传达品牌调性的方案'
            )}
          </p>
        </div>

        {/* Template Cards - Apple card style */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12">
          {templates.map((tpl) => {
            const isSelected = selected === tpl.id;
            const bgImage = bgImages[tpl.id];
            return (
              <button
                key={tpl.id}
                onClick={() => setSelected(tpl.id)}
                className="relative text-left transition-all overflow-hidden"
                style={{
                  borderRadius: '20px',
                  background: '#ffffff',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                  outline: isSelected ? `2px solid ${tc.primary}` : 'none',
                  outlineOffset: '2px',
                  transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                }}
              >
                {/* Preview Cover with background image */}
                <div className={`h-32 bg-gradient-to-br ${tpl.gradient} p-4 text-white relative overflow-hidden`} style={{ borderRadius: '20px 20px 0 0' }}>
                  {bgImage && (
                    <img
                      src={bgImage}
                      alt={tpl.name}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  )}
                  {/* 半透明遮罩确保文字可读 */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${tpl.gradient} ${bgImage ? 'opacity-50' : 'opacity-60'}`} />
                  {/* 加载中指示器 */}
                  {loadingSet.has(tpl.id) && !bgImage && (
                    <div className="absolute inset-0 flex items-center justify-center z-10">
                      <Loader2 className="w-6 h-6 animate-spin text-white/80" />
                    </div>
                  )}
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center z-10" style={{ background: '#ffffff' }}>
                      <Check className="w-3.5 h-3.5" style={{ color: tc.primary }} />
                    </div>
                  )}
                  <h3 className="text-base font-bold mt-auto relative z-10 drop-shadow-lg">{tpl.name}</h3>
                </div>

                {/* Info */}
                <div className="p-3">
                  <p className="text-xs mb-2 line-clamp-2" style={{ color: '#86868b' }}>{tpl.desc}</p>
                  <div className="space-y-1">
                    {tpl.features.slice(0, 2).map((f) => (
                      <div key={f} className="flex items-center gap-1.5 text-xs" style={{ color: '#86868b' }}>
                        <Check className="w-3 h-3 shrink-0" style={{ color: tc.primary }} />
                        {f}
                      </div>
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Detail Preview - Apple card style */}
        <div className="overflow-hidden mb-12" style={{ background: '#ffffff', borderRadius: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <div className="p-6 flex items-center gap-3">
            <div className="w-12 h-12 overflow-hidden shrink-0" style={{ borderRadius: '12px' }}>
              {bgImages[selected] ? (
                <img src={bgImages[selected]} alt={selectedTpl.name} className="w-full h-full object-cover" />
              ) : (
                <div className={`w-full h-full bg-gradient-to-br ${selectedTpl.gradient} flex items-center justify-center`}>
                  <span className="text-white font-bold text-sm">{selectedTpl.name[0]}</span>
                </div>
              )}
            </div>
            <div>
              <h3 className="font-bold text-lg" style={{ color: '#1d1d1f' }}>{selectedTpl.name}</h3>
              <p className="text-sm" style={{ color: '#86868b' }}>{selectedTpl.desc}</p>
            </div>
          </div>
          <div className="px-6 pb-6">
            <div className="flex gap-6">
              {/* Mini preview with background image */}
              <div className="w-56 h-72 overflow-hidden shrink-0" style={{ background: '#ffffff', borderRadius: '12px', boxShadow: '0 1px 6px rgba(0,0,0,0.04)' }}>
                <div className="h-24 relative overflow-hidden">
                  {bgImages[selected] ? (
                    <>
                      <img src={bgImages[selected]} alt="" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center px-4">
                        <span className="text-white text-xs font-bold text-center leading-tight">
                          {answers?.pos_core_claim || answers?.themeTitle || answers?.rawInput || '数字营销方案'}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className={`w-full h-full bg-gradient-to-br ${selectedTpl.gradient} flex items-center justify-center px-4`}>
                      <span className="text-white text-xs font-bold text-center leading-tight">
                        {answers?.pos_core_claim || answers?.themeTitle || answers?.rawInput || '数字营销方案'}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-3 space-y-1.5">
                  <div className="h-1.5 rounded w-3/4" style={{ background: '#e8e8ed' }} />
                  <div className="h-1.5 rounded w-full" style={{ background: '#f5f5f7' }} />
                  <div className="h-1.5 rounded w-5/6" style={{ background: '#f5f5f7' }} />
                  <div className="mt-3 h-1.5 rounded w-2/3" style={{ background: '#e8e8ed' }} />
                  <div className="h-1.5 rounded w-full" style={{ background: '#f5f5f7' }} />
                  <div className="h-1.5 rounded w-4/5" style={{ background: '#f5f5f7' }} />
                  <div className="mt-3 h-1.5 rounded w-3/4" style={{ background: '#e8e8ed' }} />
                  <div className="h-1.5 rounded w-full" style={{ background: '#f5f5f7' }} />
                  <div className="h-1.5 rounded w-5/6" style={{ background: '#f5f5f7' }} />
                  <div className="mt-3 h-1.5 rounded w-1/2" style={{ background: '#e8e8ed' }} />
                </div>
              </div>

              <div className="flex-1">
                <h4 className="font-bold text-lg mb-2" style={{ color: '#1d1d1f' }}>{selectedTpl.name} 风格详情</h4>
                <p className="text-sm mb-5" style={{ color: '#86868b' }}>{selectedTpl.desc}</p>
                <div className="grid grid-cols-2 gap-3">
                  {selectedTpl.features.map((f) => (
                    <div key={f} className="flex items-center gap-2 text-sm px-3 py-2.5" style={{ color: '#1d1d1f', background: '#f5f5f7', borderRadius: '12px' }}>
                      <Check className="w-3.5 h-3.5 shrink-0" style={{ color: tc.primary }} />
                      {f}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action - Apple pill button style */}
        <div className="flex justify-center">
          <button
            onClick={() => onSelect(selected, bgImages[selected] || null)}
            className="flex items-center gap-3 font-semibold text-lg text-white transition-all"
            style={{
              background: tc.primary,
              borderRadius: '980px',
              padding: '14px 40px',
              boxShadow: `0 4px 16px ${tc.primary}40`,
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = tc.secondary;
              e.currentTarget.style.boxShadow = `0 6px 20px ${tc.primary}59`;
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = tc.primary;
              e.currentTarget.style.boxShadow = `0 4px 16px ${tc.primary}40`;
            }}
          >
            开始生成方案
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </main>
    </div>
  );
}
