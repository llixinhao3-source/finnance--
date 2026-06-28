import { createContext, useContext } from 'react';

// 每种模板对应的动态主题配色（覆盖Apple默认蓝色）
export const THEME_COLORS = {
  professional:  { accent: '#0071e3', accentLight: '#e5f0ff', accentDark: '#0058b0', gradient: 'linear-gradient(135deg, #4f46e5, #7c3aed)' },
  ink_wash:      { accent: '#78716c', accentLight: '#f5f0eb', accentDark: '#57534e', gradient: 'linear-gradient(135deg, #57534e, #b45609)' },
  palace_red:    { accent: '#991b1b', accentLight: '#fef2f2', accentDark: '#7f1d1d', gradient: 'linear-gradient(135deg, #991b1b, #ca8a04)' },
  celadon:       { accent: '#0f766e', accentLight: '#ecfdf5', accentDark: '#065f46', gradient: 'linear-gradient(135deg, #0f766e, #047857)' },
  brocade:       { accent: '#6b21a8', accentLight: '#faf5ff', accentDark: '#581c87', gradient: 'linear-gradient(135deg, #6b21a8, #be185d)' },
  ink_gold:      { accent: '#d97706', accentLight: '#fffbeb', accentDark: '#92400e', gradient: 'linear-gradient(135deg, #1f1f1f, #d97706)' },
  silk_dream:    { accent: '#db2777', accentLight: '#fdf2f8', accentDark: '#9d174d', gradient: 'linear-gradient(135deg, #db2777, #a855f7)' },
  tea_green:     { accent: '#156e03', accentLight: '#f0fdf4', accentDark: '#052e16', gradient: 'linear-gradient(135deg, #156e03, #4d7c0f)' },
  dark_tea:      { accent: '#924a0e', accentLight: '#fffbeb', accentDark: '#78350f', gradient: 'linear-gradient(135deg, #924a0e, #9a3412)' },
  blue_white:    { accent: '#1e40af', accentLight: '#eff6ff', accentDark: '#1e3a8a', gradient: 'linear-gradient(135deg, #1e40af, #38bdf8)' },
  kiln_fire:     { accent: '#c2410c', accentLight: '#fff7ed', accentDark: '#9a3412', gradient: 'linear-gradient(135deg, #c2410c, #dc2626)' },
  aged_gold:     { accent: '#924a0e', accentLight: '#fffbeb', accentDark: '#78350f', gradient: 'linear-gradient(135deg, #924a0e, #ca8a04)' },
  night_brew:    { accent: '#3730a3', accentLight: '#eef2ff', accentDark: '#312e81', gradient: 'linear-gradient(135deg, #312e81, #2563eb)' },
  spice_red:     { accent: '#dc2626', accentLight: '#fef2f2', accentDark: '#991b1b', gradient: 'linear-gradient(135deg, #dc2626, #f97316)' },
  harvest_gold:  { accent: '#ca8a04', accentLight: '#fffbeb', accentDark: '#a16207', gradient: 'linear-gradient(135deg, #ca8a04, #d97706)' },
  fresh_green:   { accent: '#16a34a', accentLight: '#f0fdf4', accentDark: '#15803d', gradient: 'linear-gradient(135deg, #16a34a, #059669)' },
  mountain_mist: { accent: '#334e68', accentLight: '#f1f5f9', accentDark: '#1a365d', gradient: 'linear-gradient(135deg, #334e68, #10b981)'