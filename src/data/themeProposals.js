// 营销主线选题生成器 - 根据用户的模糊想法动态生成有实操价值的营销主线

// 关键词→行业属性映射
const KEYWORD_ANALYSIS = {
  // 非遗类
  非遗: { category: '非遗', traits: ['千年技艺', '文化资产', '匠人精神', '保护传承'], painPoints: ['真假难辨', '体验缺失', '场景断层', '价格错位'] },
  刺绣: { category: '刺绣', traits: ['丝线工艺', '双面绝艺', '服饰文化', '手作美学'], painPoints: ['真假难辨', '场景脱节', '价格门槛', '体验缺失'] },
  苏绣: { category: '苏绣', traits: ['平绣绝艺', '姑苏文化', '丝线美学', '文人雅韵'], painPoints: ['认知断层', '场景脱节', '价格门槛', '体验缺失'] },
  蜀绣: { category: '蜀绣', traits: ['蜀地针法', '巴蜀文化', '三异绝技', '锦官城韵'], painPoints: ['认知断层', '场景脱节', '价格门槛', '体验缺失'] },
  湘绣: { category: '湘绣', traits: ['掺针绝艺', '湖湘文化', '狮虎题材', '楚地风韵'], painPoints: ['认知断层', '场景脱节', '价格门槛', '体验缺失'] },
  // 茶类
  茶: { category: '茶', traits: ['产地风土', '茶道文化', '健康属性', '社交媒介'], painPoints: ['真假难辨', '场景老旧', '价格不透明', '体验单一'] },
  茶叶: { category: '茶', traits: ['产地风土', '茶道文化', '健康属性', '社交媒介'], painPoints: ['真假难辨', '场景老旧', '价格不透明', '体验单一'] },
  绿茶: { category: '茶', traits: ['春芽鲜嫩', '健康抗氧化', '清雅美学', '日常饮品'], painPoints: ['品质参差', '场景老旧', '年轻人不碰', '品牌分散'] },
  普洱: { category: '茶', traits: ['越陈越香', '收藏投资', '产区认证', '古树稀缺'], painPoints: ['真假难辨', '价格混乱', '入门门槛高', '圈层封闭'] },
  // 陶瓷类
  陶瓷: { category: '陶瓷', traits: ['窑火工艺', '器物美学', '釉色艺术', '日用与收藏双属性'], painPoints: ['真伪难辨', '审美断层', '价格两极', '体验缺失'] },
  景德镇: { category: '陶瓷', traits: ['千年瓷都', '御窑传承', '青花粉彩', '匠人聚集'], painPoints: ['品牌稀释', '价格混乱', '创新不足', '体验缺失'] },
  紫砂: { category: '陶瓷', traits: ['宜兴泥料', '文人壶道', '养壶文化', '实用收藏兼备'], painPoints: ['代工乱象', '价格虚高', '年轻断层', '场景单一'] },
  // 酒类
  酒: { category: '酒', traits: ['酿造工艺', '产区风土', '文化礼赠', '社交场景'], painPoints: ['年轻断层', '场景固化', '品牌同质', '价格不透明'] },
  白酒: { category: '酒', traits: ['固态发酵', '产区背书', '商务社交', '收藏增值'], painPoints: ['年轻人不喝', '场景固化', '品牌垄断', '创新不足'] },
  黄酒: { category: '酒', traits: ['古法酿造', '温饮文化', '药膳同源', '江南雅韵'], painPoints: ['认知老化', '场景单一', '年轻断层', '区域局限'] },
  米酒: { category: '酒', traits: ['古法酿造', '低度微醺', '甜润易饮', '乡愁记忆'], painPoints: ['认知低级', '品牌缺失', '场景单一', '年轻断层'] },
  // 美食类
  美食: { category: '美食', traits: ['地域风味', '烹饪技艺', '文化记忆', '社交属性'], painPoints: ['品牌缺失', '品质不稳', '场景单一', '出圈困难'] },
  糕点: { category: '美食', traits: ['传统技艺', '节庆文化', '礼赠属性', '地域特色'], painPoints: ['品牌老化', '包装落后', '年轻断层', '场景单一'] },
  点心: { category: '美食', traits: ['手工技艺', '茶点文化', '精致美学', '社交礼赠'], painPoints: ['品牌缺失', '场景老旧', '包装落后', '年轻断层'] },
  小吃: { category: '美食', traits: ['街头烟火', '地域记忆', '快消属性', '社交传播'], painPoints: ['品牌缺失', '品质不稳', '卫生质疑', '出圈困难'] },
  腊味: { category: '美食', traits: ['古法腌制', '节气文化', '年节礼赠', '地域风味'], painPoints: ['季节局限', '健康质疑', '品牌分散', '年轻断层'] },
  酱菜: { category: '美食', traits: ['古法酿造', '佐餐刚需', '地域记忆', '健康发酵'], painPoints: ['低级认知', '品牌缺失', '包装落后', '年轻断层'] },
  // 丝绸类
  丝绸: { category: '丝绸', traits: ['丝织工艺', '东方美学', '服饰文化', '礼赠高端'], painPoints: ['场景单一', '年轻断层', '品牌老化', '体验缺失'] },
  // 中药/养生类
  中药: { category: '养生', traits: ['药食同源', '千年验方', '体质调理', '文化智慧'], painPoints: ['年轻断层', '口感不佳', '场景单一', '品牌老化'] },
  养生: { category: '养生', traits: ['预防医学', '体质管理', '自然疗法', '慢生活美学'], painPoints: ['伪科学干扰', '体验缺失', '年轻断层', '场景固化'] },
  // 手工艺类
  漆器: { category: '非遗', traits: ['大漆工艺', '东方美学', '耐用艺术', '匠心独运'], painPoints: ['认知极低', '场景缺失', '价格门槛', '传承断层'] },
  木雕: { category: '非遗', traits: ['刀法绝艺', '文人雅器', '古建传承', '材质美学'], painPoints: ['场景单一', '年轻断层', '品牌缺失', '体验缺失'] },
  剪纸: { category: '非遗', traits: ['镂空艺术', '民俗文化', '节庆符号', '简约美学'], painPoints: ['低价值认知', '场景局限', '创新不足', '品牌缺失'] },
  // 文创类
  文创: { category: '文创', traits: ['文化转化', '设计驱动', '年轻消费', '社交货币'], painPoints: ['同质化', '文化浅表', '复购低', 'IP匮乏'] },
};

// 4大主线方向模板
const ANGLE_TEMPLATES = [
  {
    id: 'brand',
    label: '品牌化破局',
    titlePatterns: [
      '从0到1：{kw}品牌化运营的数字化破局',
      '{kw}品牌觉醒：一个被低估的宝藏如何被全世界看见',
      '破壁而出：{kw}从"好东西"到"好品牌"的进化之路',
    ],
    coreTemplate: '以"品牌化+数字化+内容驱动"为主线，将{kw}从{pain1}状态升级为有认知、有渠道、有复购的品牌',
    storyTemplates: [
      '一个好产品如何被更多人看见——{kw}的品牌觉醒之路',
      '{trait1}不缺，缺的是让更多人知道的方式——{kw}的品牌突围',
      '当{kw}终于有了自己的名字——从产品到品牌的蜕变',
    ],
  },
  {
    id: 'youth',
    label: '年轻化转型',
    titlePatterns: [
      '{kw}×新消费：当传统遇见Z世代',
      '{kw}的年轻化实验：用{trait2}重新定义{kw}',
      '新{kw}主义：千年{trait1}如何走进年轻人的日常',
    ],
    coreTemplate: '以"年轻化+场景创新+社交传播"为主线，让{kw}与Z世代消费习惯深度结合，实现品销合一',
    storyTemplates: [
      '不是传统变了，而是表达方式变了——{kw}的年轻化叙事',
      '当00后爱上{kw}——{trait2}的当代社交革命',
      '从{pain2}到"我要晒"——{kw}的社交货币化之路',
    ],
  },
  {
    id: 'content',
    label: '内容变现',
    titlePatterns: [
      '文化即流量：{kw}的故事营销与内容变现',
      '{kw}叙事学：{trait1}如何变成让消费者主动传播的故事',
      '从{trait1}到商业闭环：{kw}的文化价值变现之路',
    ],
    coreTemplate: '以"文化故事+内容种草+全渠道转化"为主线，将{kw}背后的{trait1}转化为流量，将流量转化为销量',
    storyTemplates: [
      '好故事就是最好的营销——{kw}的文化流量密码',
      '每一个{kw}都有一段值得讲述的故事——内容即转化',
      '{trait1}是最深的护城河——{kw}的故事如何打动人心',
    ],
  },
  {
    id: 'experience',
    label: '体验闭环',
    titlePatterns: [
      '{kw}新零售：线上线下融合的体验式营销',
      '{kw}体验场：从{pain3}到沉浸式消费的O2O革命',
      '先种草，再体验：{kw}的全链路触达与转化',
    ],
    coreTemplate: '以"线上种草+线下体验+私域运营"为主线，构建从认知到体验到复购的完整消费闭环',
    storyTemplates: [
      '先种草，再体验，最后爱上——{kw}的全渠道触达',
      '从{pain3}到沉浸式消费——{kw}的体验经济实验',
      '一场{kw}体验如何从线上延续到线下再回到线上',
    ],
  },
];

/**
 * 根据用户输入动态生成4条营销主线选题
 * 每条主线从4个不同方向切入，确保差异化
 */
export function generateThemeProposals(input) {
  if (!input) return [];

  const keyword = input.trim();
  const analysis = analyzeKeyword(keyword);

  // 为4个方向各生成1条选题
  const proposals = ANGLE_TEMPLATES.map((angle, idx) => {
    const titlePattern = pickRandom(angle.titlePatterns, idx);
    const storyPattern = pickRandom(angle.storyTemplates, idx);

    return {
      title: fillTemplate(titlePattern, keyword, analysis),
      core: fillTemplate(angle.coreTemplate, keyword, analysis),
      story: fillTemplate(storyPattern, keyword, analysis),
      angle: angle.label,
      keyword: analysis.category || keyword,
    };
  });

  return proposals;
}

/**
 * 分析关键词，提取行业属性
 */
function analyzeKeyword(keyword) {
  const k = keyword.toLowerCase();

  // 精确匹配
  if (KEYWORD_ANALYSIS[keyword]) {
    return KEYWORD_ANALYSIS[keyword];
  }

  // 模糊匹配
  for (const [key, val] of Object.entries(KEYWORD_ANALYSIS)) {
    if (k.includes(key) || key.includes(k)) {
      return val;
    }
  }

  // 无匹配：根据关键词本身推断
  return inferFromKeyword(keyword);
}

/**
 * 无匹配时，从关键词本身推断行业属性
 */
function inferFromKeyword(keyword) {
  // 根据关键词长度和常见后缀推断
  const foodSuffixes = ['饼', '糕', '酥', '糖', '面', '粉', '饺', '粽', '丸', '脯', '干', '酱', '醋', '酒', '茶', '肠', '肉', '鸭', '鸡', '鹅', '鱼', '虾', '蟹'];
  const craftSuffixes = ['绣', '雕', '刻', '织', '染', '漆', '陶', '瓷', '纸', '扇', '伞'];
  const drinkSuffixes = ['酒', '茶', '酿', '浆', '饮'];

  const isFood = foodSuffixes.some(s => keyword.endsWith(s));
  const isCraft = craftSuffixes.some(s => keyword.endsWith(s) || keyword.includes(s));
  const isDrink = drinkSuffixes.some(s => keyword.endsWith(s));

  if (isDrink) {
    return {
      category: '饮品',
      traits: ['酿造工艺', '产地风土', '文化记忆', '社交场景'],
      painPoints: ['年轻断层', '场景固化', '品牌缺失', '出圈困难'],
    };
  }
  if (isFood) {
    return {
      category: '美食',
      traits: ['传统技艺', '地域风味', '文化记忆', '节庆礼赠'],
      painPoints: ['品牌缺失', '年轻断层', '场景单一', '出圈困难'],
    };
  }
  if (isCraft) {
    return {
      category: '非遗',
      traits: ['手工绝艺', '文化传承', '匠人精神', '东方美学'],
      painPoints: ['认知断层', '场景缺失', '价格门槛', '体验缺失'],
    };
  }

  // 通用
  return {
    category: keyword,
    traits: ['文化底蕴', '独特价值', '市场潜力', '消费需求'],
    painPoints: ['品牌缺失', '认知不足', '渠道匮乏', '体验缺失'],
  };
}

/**
 * 填充模板变量
 */
function fillTemplate(template, keyword, analysis) {
  return template
    .replace(/\{kw\}/g, keyword)
    .replace(/\{trait1\}/g, analysis.traits[0] || '文化底蕴')
    .replace(/\{trait2\}/g, analysis.traits[1] || '独特价值')
    .replace(/\{pain1\}/g, analysis.painPoints[0] || '品牌缺失')
    .replace(/\{pain2\}/g, analysis.painPoints[1] || '认知不足')
    .replace(/\{pain3\}/g, analysis.painPoints[2] || '渠道匮乏');
}

/**
 * 从数组中按索引选一个（循环取用）
 */
function pickRandom(arr, idx) {
  return arr[idx % arr.length];
}
