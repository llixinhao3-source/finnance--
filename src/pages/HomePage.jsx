import { useState } from 'react';
import { Sparkles, ArrowRight, BookOpen, Target, Users, Zap, Presentation } from 'lucide-react';
import { getThemeColor } from '../data/themeColors';

const EXAMPLES = [
  { text: '苏绣非遗数字营销', tag: '非遗手工艺' },
  { text: '普洱茶品牌推广', tag: '茶文化' },
  { text: '景德镇陶瓷文创', tag: '文创产品' },
  { text: '贵州苗银国潮品牌', tag: '民族工艺' },
];

const STEPS = [
  { icon: Target, title: '输入想法', desc: '输入一个模糊的营销想法' },
  { icon: Users, title: '引导问答', desc: '苏格拉底式提问梳理需求' },
  { icon: BookOpen, title: '生成方案', desc: '自动生成国赛级营销方案' },
  { icon: Zap, title: '导出PDF', desc: '一键导出完整方案文档' },
  { icon: Presentation, title: '导出PPT', desc: '一键生成演示文稿PPTX' },
];

export default function HomePage({ onStart, themeColor = getThemeColor('professional') }) {
  const [input, setInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      onStart(input.trim());
    }
  };

  const handleExample = (text) => {
    setInput(text);
  };

  return (
    <div style={{ backgroundColor: '#f5f5f7', minHeight: '100vh' }}>
      {/* Navigation */}
      <header
        className="sticky top-0 z-10"
        style={{
          backgroundColor: 'rgba(255,255,255,0.8)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          boxShadow: '0 1px 0 rgba(0,0,0,0.04)',
        }}
      >
        <div className="max-w-6xl mx-auto px-6 h-12 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#1d1d1f' }}
            >
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span
              className="font-bold text-base"
              style={{ color: '#1d1d1f' }}
            >
              智营方案
            </span>
          </div>
          <div className="text-sm" style={{ color: '#86868b' }}>
            数字营销方案生成平台
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-6xl mx-auto px-6">
        <div className="py-32 text-center">
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-8"
            style={{ backgroundColor: themeColor.light, color: themeColor.primary }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            苏格拉底式引导 · 国赛级方案 · 一键生成PDF/PPT
          </div>

          {/* Heading */}
          <h1
            className="mb-6 leading-tight"
            style={{
              fontSize: 56,
              fontWeight: 700,
              color: '#1d1d1f',
              letterSpacing: '-0.02em',
            }}
          >
            从一个想法
            <br />
            到一份国赛级方案
          </h1>

          {/* Subtitle */}
          <p
            className="mb-14 max-w-2xl mx-auto leading-relaxed"
            style={{
              fontSize: 21,
              fontWeight: 400,
              color: '#86868b',
            }}
          >
            输入你的模糊想法，AI将通过苏格拉底式引导提问，帮你系统化梳理需求，
            自动生成结构完整、专业规范的数字营销方案PDF
          </p>

          {/* Input */}
          <form onSubmit={handleSubmit} className="max-w-2xl mx-auto mb-8">
            <div
              className="relative flex items-center p-2 transition-all"
              style={{
                backgroundColor: '#fff',
                borderRadius: 980,
                boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              }}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="输入你的想法，例如：我想做一个关于苏绣的数字营销方案..."
                className="flex-1 px-5 py-3 text-lg outline-none bg-transparent"
                style={{
                  color: '#1d1d1f',
                }}
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="flex items-center gap-2 px-6 py-3 text-white font-medium shrink-0 transition-all"
                style={{
                  backgroundColor: themeColor.primary,
                  borderRadius: 980,
                  opacity: input.trim() ? 1 : 0.4,
                  cursor: input.trim() ? 'pointer' : 'not-allowed',
                }}
                onMouseEnter={(e) => {
                  if (input.trim()) e.currentTarget.style.backgroundColor = themeColor.accent;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = themeColor.primary;
                }}
              >
                开始生成
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Examples */}
          <div className="flex flex-wrap justify-center gap-3 mb-24">
            {EXAMPLES.map((ex) => (
              <button
                key={ex.text}
                onClick={() => handleExample(ex.text)}
                className="flex items-center gap-2 px-4 py-2.5 text-sm transition-all"
                style={{
                  backgroundColor: '#fff',
                  borderRadius: 980,
                  color: '#1d1d1f',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.02)';
                  e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.04)';
                }}
              >
                <span
                  className="px-2 py-0.5 rounded text-xs"
                  style={{ backgroundColor: themeColor.light, color: themeColor.primary }}
                >
                  {ex.tag}
                </span>
                {ex.text}
              </button>
            ))}
          </div>
        </div>

        {/* Steps */}
        <div className="pb-32">
          <h2
            className="text-center text-sm font-semibold uppercase tracking-wider mb-12"
            style={{ color: '#86868b' }}
          >
            五步完成方案
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
            {STEPS.map((step, i) => (
              <div
                key={i}
                className="relative p-7 transition-all"
                style={{
                  backgroundColor: '#fff',
                  borderRadius: 20,
                  boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.02)';
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.06)';
                }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: themeColor.light }}
                  >
                    <step.icon className="w-5 h-5" style={{ color: themeColor.primary }} />
                  </div>
                  <span
                    className="text-xs font-bold"
                    style={{ color: '#86868b' }}
                  >
                    0{i + 1}
                  </span>
                </div>
                <h3
                  className="font-semibold mb-1.5"
                  style={{ color: '#1d1d1f', fontSize: 17 }}
                >
                  {step.title}
                </h3>
                <p
                  className="text-sm"
                  style={{ color: '#86868b', fontWeight: 400 }}
                >
                  {step.desc}
                </p>
                {i < 4 && (
                  <ArrowRight
                    className="hidden md:block absolute -right-3.5 top-1/2 -translate-y-1/2 w-5 h-5"
                    style={{ color: '#d2d2d7' }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={{ backgroundColor: '#f5f5f7' }}>
        <div className="max-w-6xl mx-auto px-6 py-8 text-center text-sm" style={{ color: '#86868b' }}>
          智营方案 - 智能数字营销方案生成平台
        </div>
      </footer>
    </div>
  );
}
