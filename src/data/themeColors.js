/**
 * 主题配色系统 - 根据templateId提供动态主题色
 * 每个模板对应完整配色方案，贯穿全站使用
 */

// 主色映射 - 与后端ppt_generator.py保持一致
export const THEME_COLORS = {
  professional: { primary: '#4f46e5', secondary: '#7c3aed', accent: '#6366f1', light: '#eef2ff', name: '专业经典' },
  ink_wash: { primary: '#78716c', secondary: '#b45609', accent: '#929a95', light: '#f5f0eb', name: '水墨丹青' },
  palace_red: { primary: '#991b1b', secondary: '#ca8a04', accent: '#dc2626', light: '#fef2f2', name: '宫墙朱红' },
  celadon: { primary: '#0f766e', secondary: '#047857', accent: '#14b8a6', light: '#ecfdf5', name: '青瓷雅韵' },
  brocade: { primary: '#6b21a8', secondary: '#be185d', accent: '#a855f7', light: '#faf5ff', name: '锦绣华章' },
  ink_gold: { primary: '#d97706', secondary: '#1f1f1f', accent: '#f59e0b', light: '#1c1c1c', name: '墨韵金辉' },
  silk_dream: { primary: '#db2777', secondary: '#a854f7', accent: '#f47eb8', light: '#fdf2f8', name: '丝语如梦' },
  tea_green: { primary: '#156e03', secondary: '#4d7c0f', accent: '#65a30d', light: '#f0fdf4', name: '翠芽春晓' },
  dark_tea: { primary: '#924a0e', secondary: '#9a3412', accent: '#b45609', light: '#fffbeb', name: '陈香古韵' },
  blue_white: { primary: '#1e40af', secondary: '#38bdf8', accent: '#3b82f6', light: '#eff6ff', name: '青花素韵' },
  kiln_fire: { primary: '#c2410c', secondary: '#dc2626', accent: '#ea580c', light: '#fff7ed', name: '窑火流光' },
  aged_gold: { primary: '#924a0e', secondary: '#ca8a04', accent: '#e59d0b', light: '#fffbeb', name: '陈酿流金' },
  night_brew: { primary: '#3730a3', secondary: '#2563eb', accent: '#6d5cfa', light: '#eef2ff', name: '夜酿星辉' },
  spice_red: { primary: '#dc2626', secondary: '#f97316', accent: '#ef4444', light: '#fef2f2', name: '辣色生香' },
  harvest_gold: { primary: '#ca8a04', secondary: '#d97706', accent: '#e59d0b', light: '#fffbeb', name: '麦浪金秋' },
  fresh_green: { primary: '#16a34a', secondary: '#059669', accent: '#34d399', light: '#ecfdf5', name: '鲜翠欲滴' },
  mountain_mist: { primary: '#334e68', secondary: '#10b981', accent: '#64748b', light: '#f1f5f9', name: '云山雾绕' },
  creative_orient: { primary: '#b91c1c', secondary: '#d97706', accent: '#dc2626', light: '#fef2f2', name: '东方创想' },
  fresh_modern: { primary: '#059669', secondary: '#14b8a6', accent: '#10b981', light: '#ecfdf5', name: '清新现代' },
  dark_luxury: { primary: '#d97706', secondary: '#1f1f1f', accent: '#f59e0b', light: '#1c1c1c', name: '暗夜奢享' },
};

// 关键词→模板推断（用于SocraticDialog阶段提前预览主题色）
export function inferThemeFromKeyword(keyword) {
  const k = (keyword || '').toLowerCase();
  if (k.includes('绣') || k.includes('丝绸') || k.includes('织')) return 'silk_dream';
  if (k.includes('茶') || k.includes('普洱') || k.includes('龙井')) return 'tea_green';
  if (k.includes('陶瓷') || k.includes('瓷') || k.includes('窑')) return 'blue_white';
  if (k.includes('酒') || k.includes('酿') || k.includes('微醺')) return 'aged_gold';
  if (k.includes('美食') || k.includes('饼') || k.includes('食')) return 'spice_red';
  if (k.includes('非遗') || k.includes('传统') || k.includes('古')) return 'ink_wash';
  if (k.includes('银') || k.includes('苗') || k.includes('民族')) return 'palace_red';
  return 'professional';
}

// 获取主题配色
export function getThemeColor(templateId) {
  return THEME_COLORS[templateId] || THEME_COLORS.professional;
}
