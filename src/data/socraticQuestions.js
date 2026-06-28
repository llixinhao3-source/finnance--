// 苏格拉底式问询模块 - 核心问题库
// 每个模块包含多个引导性问题，系统根据用户回答动态调整后续问题

export const SOCRATIC_MODULES = [
  {
    id: 'positioning',
    title: '项目定位',
    icon: '🎯',
    description: '明确项目的核心定位与方向',
    questions: [
      {
        id: 'pos_1',
        question: '你的项目主体是什么？是"非遗技艺传承"，还是一个具体的"文创品牌"或"企业"？',
        options: [
          '非遗技艺传承与保护',
          '文创品牌打造',
          '企业/工作室品牌推广',
          '文旅体验项目',
        ],
        hint: '提示：国赛方案中，"品牌化运营"比"纯技艺保护"更受评委青睐，建议选择一个具体可运营的主体。',
        allowCustom: true,
      },
      {
        id: 'pos_2',
        question: '你更希望方案侧重哪个方向？',
        options: [
          '文化保护与传承',
          '商业品牌推广',
          '文旅体验创新',
          '数字化创新转型',
        ],
        hint: '建议：国赛评分更看重"商业落地可行性"，纯文化保护类方案需要增加商业转化逻辑。',
        allowCustom: true,
      },
      {
        id: 'pos_3',
        question: '你的项目核心卖点可以凝练成一句话吗？例如："让千年苏绣走进Z世代的日常"',
        options: [],
        hint: '一个好的核心卖点 = 传统文化元素 + 目标人群 + 使用场景，越具体越有说服力。',
        allowCustom: true,
        placeholder: '例如：让千年苏绣走进Z世代的日常',
      },
    ],
  },
  {
    id: 'audience',
    title: '目标用户与场景',
    icon: '👥',
    description: '精准定义目标用户和消费场景',
    questions: [
      {
        id: 'aud_1',
        question: '你的核心目标用户是谁？',
        options: [
          'Z世代国潮爱好者（18-30岁）',
          '新中产文化消费者（30-45岁）',
          '高端礼品采购者',
          '文旅纪念品消费者',
        ],
        hint: '建议：聚焦1-2个核心人群深入分析，比"覆盖所有人"更有说服力。',
        allowCustom: true,
        multiSelect: true,
      },
      {
        id: 'aud_2',
        question: '你计划主攻的核心消费场景是什么？',
        options: [
          '日常穿搭配饰',
          '新中式家居装饰',
          '国风社交体验（下午茶/手作坊）',
          '节日礼品/伴手礼',
        ],
        hint: '场景越具体，营销策略越精准。国赛方案建议选择1-2个核心场景深入策划。',
        allowCustom: true,
        multiSelect: true,
      },
      {
        id: 'aud_3',
        question: '你的目标用户目前对这个品类的认知程度如何？',
        options: [
          '完全不了解，需要从零教育',
          '略有耳闻，但不知如何消费',
          '有一定认知，但缺乏购买渠道',
          '认知度较高，需要促成转化',
        ],
        hint: '认知程度决定了你的营销策略应侧重"种草教育"还是"促转化"。',
        allowCustom: false,
      },
    ],
  },
  {
    id: 'product',
    title: '产品与卖点',
    icon: '💎',
    description: '定义产品形态与独特竞争优势',
    questions: [
      {
        id: 'prod_1',
        question: '你计划主推的产品形态是什么？',
        options: [
          '高端定制艺术品/收藏品',
          '大众消费品（丝巾、团扇、帆布包等）',
          '数字化产品（数字藏品/NFT/虚拟体验）',
          '体验服务（手作工坊/研学课程）',
        ],
        hint: '建议：国赛方案中，"产品矩阵"策略（高+中+低搭配）比单一产品更具商业说服力。',
        allowCustom: true,
        multiSelect: true,
      },
      {
        id: 'prod_2',
        question: '你认为区别于竞品的最大独特优势是什么？',
        options: [
          '独特工艺技术（如双面绣等）',
          '深厚的文化故事与IP价值',
          '地域稀缺性与产地背书',
          '创新的产品形态（非遗+X）',
        ],
        hint: '好的USP需要满足：① 竞品难以模仿 ② 用户真正在意 ③ 可被验证和传播',
        allowCustom: true,
      },
      {
        id: 'prod_3',
        question: '你的产品定价策略倾向？',
        options: [
          '高端溢价（体现稀缺性与收藏价值）',
          '中端品质（平衡文化与消费门槛）',
          '入门引流款（降低首次体验门槛）',
          '组合定价（引流款+利润款搭配）',
        ],
        hint: '建议采用"金字塔"定价：底部引流款拉新、中部利润款盈利、顶部形象款树品牌。',
        allowCustom: false,
      },
    ],
  },
  {
    id: 'marketing',
    title: '营销策略与渠道',
    icon: '📢',
    description: '规划数字化营销策略与渠道组合',
    questions: [
      {
        id: 'mkt_1',
        question: '你计划如何将"非遗的厚重感"与"数字化的轻盈感"结合？',
        options: [
          '短视频内容种草（故事化讲述工艺）',
          '直播带货（匠人直播+场景化展示）',
          '数字藏品/NFT（文化资产数字化）',
          '社交裂变（打卡/共创/UGC）',
        ],
        hint: '建议：短视频+直播是国赛方案中"必选项"，需重点论述其内容策略与执行方案。',
        allowCustom: true,
        multiSelect: true,
      },
      {
        id: 'mkt_2',
        question: '小红书和抖音在传递文化上，你认为分别应该扮演什么角色？',
        options: [
          '小红书种草+抖音转化（经典组合）',
          '小红书深度内容+抖音破圈传播',
          '双平台同频共振，统一内容分发',
          '主攻一个平台，另一个辅助',
        ],
        hint: '小红书擅长"深度种草"和"审美背书"，抖音擅长"破圈传播"和"即时转化"——建议差异化运营。',
        allowCustom: true,
      },
      {
        id: 'mkt_3',
        question: '你计划投入的营销预算规模大约是多少？',
        options: [
          '5万以内（轻量启动，以内容换流量）',
          '5-20万（中等规模，精准投放+内容运营）',
          '20-50万（大规模推广，全渠道覆盖）',
          '50万以上（品牌级投入，整合营销）',
        ],
        hint: '国赛方案更看重"预算分配的合理性"而非金额大小，需详细说明各渠道占比与ROI预期。',
        allowCustom: false,
      },
    ],
  },
];

// 根据用户初始输入生成初步分析
export function analyzeInitialInput(input) {
  const keywords = {
    非遗: { category: '非遗传承', modules: ['positioning', 'audience', 'product', 'marketing'] },
    刺绣: { category: '非遗手工艺', modules: ['positioning', 'audience', 'product', 'marketing'] },
    苏绣: { category: '非遗手工艺-苏绣', modules: ['positioning', 'audience', 'product', 'marketing'] },
    茶叶: { category: '农产品/茶文化', modules: ['positioning', 'audience', 'product', 'marketing'] },
    白酒: { category: '酒类', modules: ['positioning', 'audience', 'product', 'marketing'] },
    美食: { category: '食品餐饮', modules: ['positioning', 'audience', 'product', 'marketing'] },
    文创: { category: '文创产品', modules: ['positioning', 'audience', 'product', 'marketing'] },
    旅游: { category: '文旅', modules: ['positioning', 'audience', 'product', 'marketing'] },
    农业: { category: '农副产品', modules: ['positioning', 'audience', 'product', 'marketing'] },
  };

  let matched = null;
  for (const [key, value] of Object.entries(keywords)) {
    if (input.includes(key)) {
      matched = { ...value, keyword: key };
      break;
    }
  }

  if (!matched) {
    matched = {
      category: '数字营销',
      keyword: input,
      modules: ['positioning', 'audience', 'product', 'marketing'],
    };
  }

  return {
    rawInput: input,
    detectedCategory: matched.category,
    detectedKeyword: matched.keyword,
    suggestedModules: matched.modules,
    greeting: `很高兴认识你！我检测到你对"${input}"感兴趣，这属于"${matched.category}"领域。\n\n接下来，我将通过一系列引导性问题，帮助你将这个想法系统化、结构化，最终生成一份国赛级的数字营销方案。\n\n我们可以从以下四个维度来梳理：\n🎯 项目定位 → 👥 目标用户 → 💎 产品卖点 → 📢 营销策略\n\n让我们从"项目定位"开始吧！`,
  };
}

// 根据问答数据生成方案大纲 - 国赛标准目录
export function generateOutline(answers) {
  return [
    {
      id: 'cover',
      title: '封面',
      children: [],
    },
    {
      id: 'toc',
      title: '目录',
      children: [],
    },
    {
      id: 'summary',
      title: '概要',
      children: [
        { id: 'project_background', title: '项目背景' },
        { id: 'core_theme', title: '核心主题' },
        { id: 'planning_objectives', title: '策划目标（量化目标 + 质化目标）' },
        { id: 'core_strategy', title: '核心策略' },
      ],
    },
    {
      id: 'introduction',
      title: '引言',
      children: [
        { id: 'brand_intro', title: '品牌 / 产品简介' },
        { id: 'service_target', title: '服务对象明确' },
        { id: 'planning_significance', title: '策划意义' },
      ],
    },
    {
      id: 'target_enterprise',
      title: '目标企业分析',
      children: [
        { id: 'enterprise_analysis', title: '企业整体分析' },
        { id: 'product_analysis', title: '产品分析' },
        { id: 'marketing_issues', title: '营销问题总结' },
      ],
    },
    {
      id: 'market_analysis',
      title: '市场分析',
      children: [
        { id: 'pest_analysis', title: '宏观环境分析（PEST模型）' },
        { id: 'industry_competitor', title: '行业与竞品分析' },
        { id: 'consumer_analysis', title: '消费者分析' },
        { id: 'swot_analysis', title: 'SWOT综合分析' },
      ],
    },
    {
      id: 'strategy',
      title: '数字营销策略制定',
      children: [
        { id: 'strategy_principles', title: '策略核心原则' },
        { id: 'marketing_theme', title: '核心营销主题阐释（内涵 + 传播口号）' },
        { id: 'three_phase_strategy', title: '三阶段递进式策略' },
        { id: 'channel_selection', title: '渠道选择与匹配' },
      ],
    },
    {
      id: 'creative',
      title: '创意设计',
      children: [
        { id: 'short_video_creative', title: '短视频创意设计（赛事硬性要求）' },
        { id: 'online_creative', title: '线上创意内容' },
        { id: 'offline_creative', title: '线下创意场景' },
      ],
    },
    {
      id: 'execution',
      title: '执行计划与预算',
      children: [
        { id: 'execution_schedule', title: '详细执行排期表' },
        { id: 'budget_allocation', title: '预算分配表' },
        { id: 'team_division', title: '人员分工' },
      ],
    },
    {
      id: 'evaluation',
      title: '数字营销效果评估',
      children: [
        { id: 'evaluation_metrics', title: '评估维度与核心指标' },
        { id: 'evaluation_method', title: '评估方法' },
        { id: 'optimization_plan', title: '优化方案' },
      ],
    },
    {
      id: 'risk_control',
      title: '风险防控与应急预案',
      children: [
        { id: 'risk_analysis', title: '潜在风险分析' },
        { id: 'emergency_plan', title: '应急预案' },
      ],
    },
    {
      id: 'appendix',
      title: '附录与参考资料',
      children: [
        { id: 'survey', title: '问卷调查（含结果统计）' },
        { id: 'data_sources', title: '数据来源标注' },
        { id: 'authorization', title: '素材授权文件' },
        { id: 'other_materials', title: '其他资料' },
      ],
    },
  ];
}
