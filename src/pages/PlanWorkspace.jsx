import { useState } from 'react';
import {
  ArrowLeft, FileText, ChevronRight, ChevronDown,
  Download, Eye, RotateCcw, Check, Loader2,
  Plus, Trash2, Edit3, Image, ArrowUp, ArrowDown, X, Presentation, Settings
} from 'lucide-react';
import { generateOutline } from '../data/socraticQuestions';
import { generatePlanContent } from '../utils/planGenerator';
import { generateSectionImage, generateAllImages } from '../utils/imageGenerator';
import { getThemeColor } from '../data/themeColors';

// 模板配色映射 - 动态查找
const GRADIENT_MAP = {
  professional: 'from-indigo-600 via-purple-600 to-indigo-800',
  ink_wash: 'from-stone-800 via-amber-800 to-stone-900',
  palace_red: 'from-red-800 via-yellow-700 to-red-950',
  celadon: 'from-teal-700 via-emerald-600 to-cyan-800',
  brocade: 'from-purple-800 via-rose-700 to-purple-950',
  ink_gold: 'from-gray-900 via-amber-600 to-gray-900',
  silk_dream: 'from-pink-600 via-rose-400 to-purple-700',
  tea_green: 'from-green-800 via-lime-600 to-green-900',
  dark_tea: 'from-amber-900 via-orange-800 to-stone-900',
  blue_white: 'from-blue-800 via-sky-400 to-blue-900',
  kiln_fire: 'from-orange-700 via-red-600 to-amber-800',
  aged_gold: 'from-amber-900 via-yellow-600 to-amber-950',
  night_brew: 'from-indigo-900 via-blue-600 to-indigo-950',
  spice_red: 'from-red-600 via-orange-500 to-red-700',
  harvest_gold: 'from-yellow-600 via-amber-500 to-orange-600',
  fresh_green: 'from-green-600 via-emerald-400 to-teal-600',
  mountain_mist: 'from-slate-700 via-emerald-500 to-slate-800',
  creative_orient: 'from-red-700 via-amber-600 to-red-900',
  fresh_modern: 'from-emerald-600 via-teal-500 to-cyan-600',
  dark_luxury: 'from-gray-900 via-amber-600 to-gray-900',
};

const COLOR_MAP = {
  professional: '#4f46e5', ink_wash: '#78716c', palace_red: '#991b1b',
  celadon: '#0f766e', brocade: '#6b21a8', ink_gold: '#d97706',
  silk_dream: '#db2777', tea_green: '#156e03', dark_tea: '#924a0e',
  blue_white: '#1e40af', kiln_fire: '#c2410c', aged_gold: '#924a0e',
  night_brew: '#3730a3', spice_red: '#dc2626', harvest_gold: '#ca8a04',
  fresh_green: '#16a34a', mountain_mist: '#334e68',
  creative_orient: '#b91c1c', fresh_modern: '#059669', dark_luxury: '#d97706',
};

export default function PlanWorkspace({ answers, templateId, templateBgImage, onBack, onExportPDF, themeColor }) {
  const tc = themeColor || getThemeColor('professional');
  const [outline, setOutline] = useState(() => generateOutline(answers));
  const [planContent, setPlanContent] = useState(() => generatePlanContent(answers, generateOutline(answers)));
  const [sectionImages, setSectionImages] = useState({});
  const [activeSection, setActiveSection] = useState(outline[0]?.id);
  const [expandedSections, setExpandedSections] = useState(
    Object.fromEntries(outline.map((s) => [s.id, true]))
  );
  const [editingContent, setEditingContent] = useState(null);
  const [editingTitle, setEditingTitle] = useState(null);
  const [titleInput, setTitleInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isGeneratingImages, setIsGeneratingImages] = useState(false);
  const [isExportingPPT, setIsExportingPPT] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [addingTo, setAddingTo] = useState(null);
  const [newTitle, setNewTitle] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [imageLoading, setImageLoading] = useState({});

  const tpl = {
    gradient: GRADIENT_MAP[templateId] || GRADIENT_MAP.professional,
    primary: tc.primary,
    accent: tc.accent,
    secondary: tc.secondary,
    light: tc.light,
  };

  const toggleSection = (id) => {
    setExpandedSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getActiveContent = () => {
    return planContent[activeSection] || '（该章节暂无内容，你可以手动编辑或点击"重新生成"）';
  };

  const handleEdit = () => {
    setEditingContent(planContent[activeSection] || '');
  };

  const handleSaveEdit = () => {
    setPlanContent((prev) => ({ ...prev, [activeSection]: editingContent }));
    setEditingContent(null);
  };

  const handleRegenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const newContent = generatePlanContent(answers, outline);
      setPlanContent((prev) => ({ ...prev, [activeSection]: newContent[activeSection] }));
      setIsGenerating(false);
    }, 1500);
  };

  // === CRUD: 添加章节 ===
  const handleAddSection = (parentId) => {
    setAddingTo(parentId);
    setNewTitle('');
  };

  const confirmAddSection = () => {
    if (!newTitle.trim()) return;
    const id = 'custom_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);

    setOutline((prev) => {
      if (addingTo === 'root') {
        return [...prev, { id, title: newTitle.trim(), children: [] }];
      }
      return prev.map((s) => {
        if (s.id === addingTo) {
          return { ...s, children: [...s.children, { id, title: newTitle.trim() }] };
        }
        return s;
      });
    });

    setPlanContent((prev) => ({ ...prev, [id]: '' }));
    setAddingTo(null);
    setNewTitle('');
    setActiveSection(id);
  };

  // === CRUD: 删除章节 ===
  const handleDelete = (sectionId) => {
    setDeletingId(sectionId);
  };

  const confirmDelete = () => {
    if (!deletingId) return;
    const id = deletingId;

    setOutline((prev) => {
      // Remove from root
      const filtered = prev.filter((s) => s.id !== id);
      if (filtered.length < prev.length) return filtered;
      // Remove from children
      return prev.map((s) => ({
        ...s,
        children: s.children.filter((c) => c.id !== id),
      }));
    });

    setPlanContent((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });

    setSectionImages((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });

    if (activeSection === id) {
      setActiveSection(outline[0]?.id);
    }
    setDeletingId(null);
  };

  // === CRUD: 编辑标题 ===
  const startEditTitle = (id, currentTitle) => {
    setEditingTitle(id);
    setTitleInput(currentTitle);
  };

  const saveEditTitle = () => {
    if (!titleInput.trim() || !editingTitle) return;
    const id = editingTitle;

    setOutline((prev) =>
      prev.map((s) => {
        if (s.id === id) return { ...s, title: titleInput.trim() };
        return {
          ...s,
          children: s.children.map((c) => (c.id === id ? { ...c, title: titleInput.trim() } : c)),
        };
      })
    );

    setEditingTitle(null);
    setTitleInput('');
  };

  // === CRUD: 移动章节 ===
  const moveSection = (id, direction) => {
    setOutline((prev) => {
      const newOutline = [...prev];
      const idx = newOutline.findIndex((s) => s.id === id);
      if (idx === -1) {
        // Maybe it's a child
        return prev.map((s) => {
          const childIdx = s.children.findIndex((c) => c.id === id);
          if (childIdx === -1) return s;
          const newChildren = [...s.children];
          const targetIdx = childIdx + (direction === 'up' ? -1 : 1);
          if (targetIdx < 0 || targetIdx >= newChildren.length) return s;
          [newChildren[childIdx], newChildren[targetIdx]] = [newChildren[targetIdx], newChildren[childIdx]];
          return { ...s, children: newChildren };
        });
      }
      const targetIdx = idx + (direction === 'up' ? -1 : 1);
      if (targetIdx < 0 || targetIdx >= newOutline.length) return prev;
      [newOutline[idx], newOutline[targetIdx]] = [newOutline[targetIdx], newOutline[idx]];
      return newOutline;
    });
  };

  // === 图片生成 ===
  const handleGenerateImage = async (sectionId) => {
    const title = getSectionTitle(sectionId);
    const keyword = answers?.detectedKeyword || answers?.rawInput || '项目';
    const prompt = `${keyword} ${title} digital marketing illustration, professional business presentation style`;

    setImageLoading((prev) => ({ ...prev, [sectionId]: true }));
    try {
      const url = await generateSectionImage(prompt);
      setSectionImages((prev) => ({ ...prev, [sectionId]: url }));
    } catch (e) {
      console.error('Image generation failed:', e);
    }
    setImageLoading((prev) => ({ ...prev, [sectionId]: false }));
  };

  // 重新生成单张图片（含背景图）
  const handleRegenerateImage = async (sectionId) => {
    setImageLoading((prev) => ({ ...prev, [sectionId]: true }));
    try {
      let url;
      if (sectionId === '_background') {
        const keyword = answers?.detectedKeyword || answers?.rawInput || '项目';
        const prompt = `${keyword} digital marketing brand presentation background, elegant abstract landscape, professional widescreen backdrop, cinematic quality, no text no people`;
        url = await generateSectionImage(prompt, 'landscape_16_9');
      } else {
        const title = getSectionTitle(sectionId);
        const keyword = answers?.detectedKeyword || answers?.rawInput || '项目';
        const prompt = `${keyword} ${title} digital marketing illustration, professional business presentation style`;
        url = await generateSectionImage(prompt);
      }
      if (url) {
        setSectionImages((prev) => ({ ...prev, [sectionId]: url }));
      }
    } catch (e) {
      console.error('Image regeneration failed:', e);
    }
    setImageLoading((prev) => ({ ...prev, [sectionId]: false }));
  };

  const handleGenerateAllImages = async () => {
    setIsGeneratingImages(true);
    const keyword = answers?.detectedKeyword || answers?.rawInput || '项目';
    const allIds = [];
    outline.forEach((s) => {
      allIds.push(s.id);
      s.children.forEach((c) => allIds.push(c.id));
    });

    const urls = await generateAllImages(keyword, allIds, (sectionId) => getSectionTitle(sectionId));
    setSectionImages((prev) => ({ ...prev, ...urls }));
    setIsGeneratingImages(false);
  };

  // === PDF导出 ===
  const handleExportPDF = async () => {
    if (isExportingPDF) return;
    setIsExportingPDF(true);
    try {
      let imgs = { ...sectionImages };
      if (!imgs._background && templateBgImage) {
        imgs._background = templateBgImage;
      }
      await onExportPDF(planContent, outline, imgs, templateId, templateBgImage);
    } catch (err) {
      console.error('PDF export failed:', err);
      alert('PDF导出失败，请重试');
    } finally {
      setIsExportingPDF(false);
    }
  };
  const handleExportPPT = async () => {
    setIsExportingPPT(true);
    try {
      // 直接用已有图片导出，不自动生成（避免长时间阻塞）
      let imagesForExport = { ...sectionImages };

      // 确保背景图存在：优先用已有的_background，否则用模板选择的背景图
      if (!imagesForExport._background && templateBgImage) {
        imagesForExport._background = templateBgImage;
      }

      const payload = {
        projectName: answers?.pos_core_claim || answers?.themeTitle || answers?.rawInput || '数字营销方案',
        themeTitle: answers?.themeTitle || '',
        keyword: answers?.detectedKeyword || answers?.rawInput || '',
        outline: outline,
        content: planContent,
        images: imagesForExport,
        templateId: templateId,
      };

      const response = await fetch('http://localhost:8000/api/generate-ppt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        throw new Error('PPT generation failed: ' + errText);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = (payload.projectName || '数字营销方案') + '_数字营销方案.pptx';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('PPT export failed:', err);
      alert('PPT导出失败：' + (err.message || '请确认后端服务已启动'));
    }
    setIsExportingPPT(false);
  };

  const getSectionTitle = (id) => {
    for (const s of outline) {
      if (s.id === id) return s.title;
      for (const c of s.children || []) {
        if (c.id === id) return c.title;
      }
    }
    return id;
  };

  const getParentSection = (childId) => {
    for (const s of outline) {
      for (const c of s.children || []) {
        if (c.id === childId) return s;
      }
    }
    return null;
  };

  const isRootSection = (id) => outline.some((s) => s.id === id);
  const getRootIndex = (id) => outline.findIndex((s) => s.id === id);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#f5f5f7' }}>
      {/* Header - Apple navigation style */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-xl">
        <div className="max-w-full mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="flex items-center gap-2 text-[#86868b] hover:text-[#1d1d1f] transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5" style={{ color: tc.primary }} />
              <span className="font-semibold text-[#1d1d1f]">方案工作台</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleGenerateAllImages}
              disabled={isGeneratingImages}
              className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-700 rounded-xl text-sm font-medium hover:bg-amber-100 disabled:opacity-50 transition-all"
            >
              {isGeneratingImages ? <Loader2 className="w-4 h-4 animate-spin" /> : <Image className="w-4 h-4" />}
              {isGeneratingImages ? '生成配图中...' : '一键生成配图'}
            </button>
            <button
              onClick={() => setShowPreview(!showPreview)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                showPreview ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-[#86868b] hover:bg-gray-200'
              }`}
            >
              <Eye className="w-4 h-4" />
              {showPreview ? '编辑模式' : '预览模式'}
            </button>
            <button
              onClick={handleExportPDF}
              disabled={isExportingPDF}
              className="flex items-center gap-2 px-5 py-2 text-white rounded-xl text-sm font-medium transition-all hover:opacity-90 disabled:opacity-50"
              style={{ background: tc.primary }}
            >
              {isExportingPDF ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {isExportingPDF ? '导出中...' : '导出PDF'}
            </button>
            <button
              onClick={handleExportPPT}
              disabled={isExportingPPT}
              className="flex items-center gap-2 px-5 py-2 text-white rounded-xl text-sm font-medium transition-all hover:opacity-90 disabled:opacity-50"
              style={{ background: tc.secondary }}
            >
              {isExportingPPT ? <Loader2 className="w-4 h-4 animate-spin" /> : <Presentation className="w-4 h-4" />}
              {isExportingPPT ? '生成中...' : '导出PPT'}
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-80"
              style={{ background: '#f5f5f7', color: '#1d1d1f' }}
            >
              <Settings className="w-4 h-4" />
              设置
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left: Outline Tree with CRUD - Apple sidebar */}
        <div className="w-72 bg-white overflow-y-auto shrink-0 flex flex-col" style={{ boxShadow: '2px 0 12px rgba(0,0,0,0.06)' }}>
          <div className="p-4 flex-1">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-[#86868b] uppercase tracking-wider">方案大纲</h3>
              <button
                onClick={() => handleAddSection('root')}
                className="p-1 text-[#86868b] rounded transition-all"
                style={{ ':hover': { color: tc.primary, backgroundColor: tc.light } }}
                title="添加章节"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-0.5">
              {outline.map((section, sIdx) => (
                <div key={section.id}>
                  <div
                    className={`group flex items-center gap-1.5 px-2 py-1.5 rounded-xl cursor-pointer transition-all text-sm ${
                      activeSection === section.id
                        ? 'bg-blue-50 text-blue-600 font-medium'
                        : 'text-[#1d1d1f] hover:bg-gray-50'
                    }`}
                    onClick={() => { setActiveSection(section.id); setEditingContent(null); }}
                  >
                    {section.children.length > 0 && (
                      <button onClick={(e) => { e.stopPropagation(); toggleSection(section.id); }} className="p-0 shrink-0">
                        {expandedSections[section.id] ? <ChevronDown className="w-3.5 h-3.5 text-[#86868b]" /> : <ChevronRight className="w-3.5 h-3.5 text-[#86868b]" />}
                      </button>
                    )}
                    {section.children.length === 0 && <span className="w-3.5 shrink-0" />}

                    {editingTitle === section.id ? (
                      <input
                        value={titleInput}
                        onChange={(e) => setTitleInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && saveEditTitle()}
                        onBlur={saveEditTitle}
                        className="flex-1 px-1 py-0 text-sm border border-blue-300 rounded-lg outline-none min-w-0"
                        onClick={(e) => e.stopPropagation()}
                        autoFocus
                      />
                    ) : (
                      <span className="truncate flex-1">{section.title}</span>
                    )}

                    {/* Action buttons */}
                    <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                      <button onClick={(e) => { e.stopPropagation(); startEditTitle(section.id, section.title); }} className="p-0.5 text-[#86868b] hover:text-[#0071e3]" title="重命名">
                        <Edit3 className="w-3 h-3" />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); moveSection(section.id, 'up'); }} className="p-0.5 text-[#86868b] hover:text-[#0071e3]" title="上移" disabled={sIdx === 0}>
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); moveSection(section.id, 'down'); }} className="p-0.5 text-[#86868b] hover:text-[#0071e3]" title="下移" disabled={sIdx === outline.length - 1}>
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); handleAddSection(section.id); }} className="p-0.5 text-[#86868b] hover:text-[#0071e3]" title="添加子章节">
                        <Plus className="w-3 h-3" />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(section.id); }} className="p-0.5 text-[#86868b] hover:text-red-500" title="删除">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>

                    {(planContent[section.id] || sectionImages[section.id]) && (
                      <Check className="w-3 h-3 shrink-0 group-hover:hidden" style={{ color: '#34c759' }} />
                    )}
                  </div>

                  {expandedSections[section.id] && section.children.length > 0 && (
                    <div className="ml-5 space-y-0.5 mt-0.5">
                      {section.children.map((child, cIdx) => (
                        <div
                          key={child.id}
                          className={`group flex items-center gap-1.5 px-2 py-1 rounded-xl cursor-pointer transition-all text-sm ${
                            activeSection === child.id
                              ? 'bg-blue-50 text-blue-600 font-medium'
                              : 'text-[#86868b] hover:bg-gray-50 hover:text-[#1d1d1f]'
                          }`}
                          onClick={() => { setActiveSection(child.id); setEditingContent(null); }}
                        >
                          {editingTitle === child.id ? (
                            <input
                              value={titleInput}
                              onChange={(e) => setTitleInput(e.target.value)}
                              onKeyDown={(e) => e.key === 'Enter' && saveEditTitle()}
                              onBlur={saveEditTitle}
                              className="flex-1 px-1 py-0 text-sm border border-blue-300 rounded-lg outline-none min-w-0"
                              onClick={(e) => e.stopPropagation()}
                              autoFocus
                            />
                          ) : (
                            <span className="truncate flex-1">{child.title}</span>
                          )}

                          <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                            <button onClick={(e) => { e.stopPropagation(); startEditTitle(child.id, child.title); }} className="p-0.5 text-[#86868b] hover:text-[#0071e3]" title="重命名">
                              <Edit3 className="w-3 h-3" />
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); moveSection(child.id, 'up'); }} className="p-0.5 text-[#86868b] hover:text-[#0071e3]" title="上移" disabled={cIdx === 0}>
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); moveSection(child.id, 'down'); }} className="p-0.5 text-[#86868b] hover:text-[#0071e3]" title="下移" disabled={cIdx === section.children.length - 1}>
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); handleDelete(child.id); }} className="p-0.5 text-[#86868b] hover:text-red-500" title="删除">
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>

                          {(planContent[child.id] || sectionImages[child.id]) && (
                            <Check className="w-3 h-3 shrink-0 group-hover:hidden" style={{ color: '#34c759' }} />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Add section input */}
            {addingTo && (
              <div className="mt-3 p-2 bg-blue-50 rounded-xl">
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && confirmAddSection()}
                  placeholder="输入章节标题..."
                  className="w-full px-3 py-1.5 text-sm border border-blue-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-300"
                  autoFocus
                />
                <div className="flex gap-2 mt-2">
                  <button onClick={confirmAddSection} className="flex-1 py-1 text-xs text-white rounded-xl hover:opacity-90" style={{ background: '#0071e3' }}>确认</button>
                  <button onClick={() => setAddingTo(null)} className="flex-1 py-1 text-xs bg-gray-100 text-[#86868b] rounded-xl hover:bg-gray-200">取消</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Content Editor */}
        <div className="flex-1 overflow-y-auto">
          {showPreview ? (
            <PreviewMode content={planContent} outline={outline} images={sectionImages} tpl={tpl} answers={answers} templateBgImage={templateBgImage} templateId={templateId} onContentChange={setPlanContent} onRegenerateSection={handleRegenerate} onRegenerateImage={handleRegenerateImage} imageLoading={imageLoading} />
          ) : (
            <div className="max-w-4xl mx-auto px-8 py-8">
              {/* Section Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  {getParentSection(activeSection) && (
                    <span className="text-xs text-[#0071e3] font-medium">
                      {getParentSection(activeSection).title} &gt;
                    </span>
                  )}
                  <h2 className="text-2xl font-bold text-[#1d1d1f]">{getSectionTitle(activeSection)}</h2>
                </div>
                <div className="flex items-center gap-2">
                  {editingContent !== null ? (
                    <>
                      <button onClick={() => setEditingContent(null)} className="px-4 py-2 text-sm text-[#86868b] hover:text-[#1d1d1f]">取消</button>
                      <button onClick={handleSaveEdit} className="flex items-center gap-1.5 px-4 py-2 text-white rounded-xl text-sm font-medium hover:opacity-90" style={{ background: '#0071e3' }}>
                        <Check className="w-4 h-4" />保存
                      </button>
                    </>
                  ) : (
                    <>
                      <button onClick={handleEdit} className="flex items-center gap-1.5 px-4 py-2 bg-white text-[#1d1d1f] rounded-xl text-sm font-medium hover:bg-gray-100 shadow-sm">编辑</button>
                      <button onClick={handleRegenerate} disabled={isGenerating} className="flex items-center gap-1.5 px-4 py-2 bg-white text-[#1d1d1f] rounded-xl text-sm font-medium hover:bg-gray-100 shadow-sm disabled:opacity-50">
                        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
                        重新生成
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Image section */}
              <div className="mb-6">
                {sectionImages[activeSection] ? (
                  <div className="rounded-2xl overflow-hidden shadow-sm bg-white">
                    <div className="relative">
                      <img src={sectionImages[activeSection]} alt={getSectionTitle(activeSection)} className="w-full h-56 object-cover" />
                      <button
                        onClick={() => setSectionImages((prev) => { const c = { ...prev }; delete c[activeSection]; return c; })}
                        className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-xl hover:bg-black/70 transition-all"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-center text-xs text-[#86868b] py-2">图：{getSectionTitle(activeSection)}</p>
                  </div>
                ) : (
                  <button
                    onClick={() => handleGenerateImage(activeSection)}
                    disabled={imageLoading[activeSection]}
                    className="w-full h-40 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center gap-2 text-[#86868b] hover:border-blue-400 hover:text-[#0071e3] hover:bg-blue-50/50 transition-all disabled:opacity-50"
                  >
                    {imageLoading[activeSection] ? (
                      <>
                        <Loader2 className="w-6 h-6 animate-spin" />
                        <span className="text-sm">正在生成配图...</span>
                      </>
                    ) : (
                      <>
                        <Image className="w-6 h-6" />
                        <span className="text-sm">点击生成该章节配图</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Content */}
              {editingContent !== null ? (
                <textarea
                  value={editingContent}
                  onChange={(e) => setEditingContent(e.target.value)}
                  className="w-full min-h-[50vh] p-6 bg-white border border-gray-200 rounded-2xl text-sm text-[#1d1d1f] leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent resize-y font-mono shadow-sm"
                />
              ) : (
                <div className="bg-white rounded-2xl p-8 shadow-sm">
                  {isGenerating ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-[#0071e3]" />
                      <span className="ml-3 text-[#86868b]">正在重新生成...</span>
                    </div>
                  ) : (
                    <div className="whitespace-pre-line text-[#1d1d1f] leading-relaxed text-[15px]">{getActiveContent()}</div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal - Apple style */}
      {deletingId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 w-96 shadow-2xl">
            <h3 className="font-bold text-[#1d1d1f] mb-2">确认删除</h3>
            <p className="text-sm text-[#86868b] mb-6">
              确定要删除章节"{getSectionTitle(deletingId)}"吗？此操作不可撤销。
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeletingId(null)} className="flex-1 py-2 text-sm bg-gray-100 text-[#1d1d1f] rounded-xl hover:bg-gray-200">取消</button>
              <button onClick={confirmDelete} className="flex-1 py-2 text-sm bg-red-500 text-white rounded-xl hover:bg-red-600">删除</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 预览模式 - 主题化背景+内容可编辑+AI重新生成
function PreviewMode({ content, outline, images, tpl, answers, templateBgImage, templateId, onContentChange, onRegenerateSection, onRegenerateImage, imageLoading }) {
  const projectName = answers?.pos_core_claim || answers?.themeTitle || answers?.rawInput || '数字营销方案';
  const themeTitle = answers?.themeTitle || '';

  // 优先使用gpt-image-2动态生成的背景图
  const bgImage = images._background || templateBgImage;

  // 编辑状态
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [regeneratingId, setRegeneratingId] = useState(null);

  // AI重新生成弹窗状态
  const [showRegenModal, setShowRegenModal] = useState(false);
  const [regenTargetId, setRegenTargetId] = useState(null);
  const [regenTargetTitle, setRegenTargetTitle] = useState('');
  const [userIdea, setUserIdea] = useState('');
  const [isRegenLoading, setIsRegenLoading] = useState(false);

  // API Key设置弹窗状态
  const [showSettings, setShowSettings] = useState(false);
  const [settingsDeepseekKey, setSettingsDeepseekKey] = useState(() => localStorage.getItem('deepseek_api_key') || '');
  const [settingsGrsaiKey, setSettingsGrsaiKey] = useState(() => localStorage.getItem('grsai_api_key') || '');

  const handleSaveSettings = () => {
    localStorage.setItem('deepseek_api_key', settingsDeepseekKey);
    localStorage.setItem('grsai_api_key', settingsGrsaiKey);
    window.__DEEPSEEK_KEY = settingsDeepseekKey;
    window.__GRSAI_KEY = settingsGrsaiKey;
    setShowSettings(false);
  };

  const handleStartEdit = (id) => {
    setEditingId(id);
    setEditText(content[id] || '');
  };

  const handleSaveEdit = () => {
    if (editingId && onContentChange) {
      onContentChange(prev => ({ ...prev, [editingId]: editText }));
    }
    setEditingId(null);
    setEditText('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  // 打开AI重新生成弹窗
  const handleRegenerate = (id) => {
    const title = outline.flatMap(s => [s, ...s.children]).find(s => s.id === id)?.title || id;
    setRegenTargetId(id);
    setRegenTargetTitle(title);
    setUserIdea('');
    setShowRegenModal(true);
  };

  // 确认AI重新生成 - 直接调用DeepSeek API（兼容GitHub Pages无后端场景）
  const handleConfirmRegenerate = async () => {
    if (!regenTargetId) return;
    setIsRegenLoading(true);
    setRegeneratingId(regenTargetId);
    try {
      const keyword = answers?.detectedKeyword || answers?.rawInput || '';
      const themeTitle = answers?.themeTitle || '';
      const currentContent = content[regenTargetId] || '';

      // 优先尝试后端代理，失败则直接调用DeepSeek API
      let newContent = '';
      try {
        const res = await fetch('http://localhost:8000/api/regenerate-section', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            section_id: regenTargetId,
            section_title: regenTargetTitle,
            current_content: currentContent,
            user_idea: userIdea,
            keyword,
            theme_title: themeTitle,
          }),
        });
        const data = await res.json();
        if (data.content) newContent = data.content;
      } catch {
        // 后端不可用，直接调用DeepSeek API
        const apiKey = window.__DEEPSEEK_KEY || '';
        if (!apiKey) {
          alert('AI重新生成需要配置DeepSeek API Key，请在页面底部的设置中输入');
          setIsRegenLoading(false);
          setRegeneratingId(null);
          setShowRegenModal(false);
          return;
        }
        const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
          body: JSON.stringify({
            model: 'deepseek-chat',
            messages: [
              { role: 'system', content: '你是数字营销方案撰写专家。请根据用户想法重新生成指定章节内容。要求：1.不要使用Markdown格式 2.不要使用分隔符如——或| 3.内容要紧扣营销主线，立意高远 4.语言自然流畅，不要有AI味道 5.直接输出正文内容' },
              { role: 'user', content: '营销主线：' + themeTitle + '\n关键词：' + keyword + '\n章节：' + regenTargetTitle + '\n当前内容：' + currentContent.slice(0, 500) + '\n用户想法：' + userIdea },
            ],
            temperature: 0.8,
            max_tokens: 2000,
          }),
        });
        const data = await res.json();
        if (data.choices && data.choices[0]) {
          newContent = data.choices[0].message.content;
        }
      }

      if (newContent && onContentChange) {
        onContentChange(prev => ({ ...prev, [regenTargetId]: newContent }));
      }
    } catch (err) {
      console.error('AI regeneration failed:', err);
      alert('AI重新生成失败：' + (err.message || '请检查网络连接'));
    }
    setIsRegenLoading(false);
    setRegeneratingId(null);
    setShowRegenModal(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-8 py-8">
      <div className="bg-white rounded-3xl shadow-lg overflow-hidden">
        {/* Cover - 主题背景图+渐变遮罩+重新生成按钮 */}
        <div className="rounded-t-3xl relative overflow-hidden group" style={{ minHeight: '280px' }}>
          {bgImage ? (
            <img src={bgImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
          ) : null}
          <div className={`absolute inset-0 bg-gradient-to-br ${tpl.gradient} ${bgImage ? 'opacity-55' : 'opacity-100'}`} />
          <div className="absolute inset-0 bg-black/10" />
          <div className="relative p-12 text-white text-center flex flex-col items-center justify-center" style={{ minHeight: '280px' }}>
            <h1 className="text-3xl font-bold mb-4 drop-shadow-lg">{projectName}</h1>
            <p className="text-xl opacity-85 drop-shadow">全链路数字营销方案</p>
            {themeTitle && (
              <p className="text-base opacity-75 mt-2 drop-shadow">营销主线：{themeTitle}</p>
            )}
            <div className="mt-8 text-sm opacity-65">
              <p>全国高校商业精英挑战赛 · 数字营销赛道</p>
            </div>
          </div>
          {/* 封面背景图生成/重新生成按钮 - 始终可见 */}
          <button
            onClick={() => onRegenerateImage('_background')}
            disabled={imageLoading?._background}
            className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-white/90 hover:text-white bg-black/30 hover:bg-black/50 backdrop-blur-sm transition-all disabled:opacity-50"
          >
            {imageLoading?._background ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Image className="w-3.5 h-3.5" />}
            {imageLoading?._background ? '生成中...' : bgImage ? '重新生成背景图' : '生成主题背景图'}
          </button>
        </div>

        {/* Table of Contents */}
        <div className="p-8 border-b border-gray-100 relative">
          <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: tpl.primary }} />
          <h2 className="text-lg font-bold text-[#1d1d1f] mb-4">目 录</h2>
          <div className="space-y-2">
            {outline.filter(s => s.id !== 'cover' && s.id !== 'toc').map((section, i) => (
              <div key={section.id}>
                <div className="flex items-center gap-3 py-1">
                  <span style={{ color: tpl.primary }} className="font-semibold text-sm w-6">{i + 1}.</span>
                  <span className="text-[#1d1d1f] font-medium text-sm">{section.title}</span>
                </div>
                {section.children.map((child, j) => (
                  <div key={child.id} className="flex items-center gap-3 py-0.5 ml-6">
                    <span className="text-[#86868b] text-xs w-6">{i + 1}.{j + 1}</span>
                    <span className="text-[#86868b] text-sm">{child.title}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Full Content */}
        <div className="p-8 space-y-10">
          {outline.filter(s => s.id !== 'cover' && s.id !== 'toc').map((section, i) => (
            <div key={section.id}>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-xl font-bold text-white px-4 py-2 rounded-xl" style={{ background: `linear-gradient(135deg, ${tpl.primary}, ${tpl.accent})` }}>
                  {i + 1}. {section.title}
                </h2>
              </div>

              <ContentBlock
                id={section.id}
                content={content[section.id]}
                image={images[section.id]}
                tpl={tpl}
                title={section.title}
                editingId={editingId}
                editText={editText}
                regeneratingId={regeneratingId}
                imageLoading={imageLoading}
                onStartEdit={handleStartEdit}
                onSaveEdit={handleSaveEdit}
                onCancelEdit={handleCancelEdit}
                onEditText={setEditText}
                onRegenerate={handleRegenerate}
                onRegenerateImage={onRegenerateImage}
              />

              {section.children.map((child, j) => (
                <div key={child.id} className="mb-6">
                  <h3 className="text-base font-semibold text-[#1d1d1f] mb-3 flex items-center gap-2" style={{ color: tpl.primary }}>
                    <span className="w-1 h-5 rounded" style={{ backgroundColor: tpl.accent }} />
                    {i + 1}.{j + 1} {child.title}
                  </h3>
                  <ContentBlock
                    id={child.id}
                    content={content[child.id]}
                    image={images[child.id]}
                    tpl={tpl}
                    title={child.title}
                    editingId={editingId}
                    editText={editText}
                    regeneratingId={regeneratingId}
                    imageLoading={imageLoading}
                    onStartEdit={handleStartEdit}
                    onSaveEdit={handleSaveEdit}
                    onCancelEdit={handleCancelEdit}
                    onEditText={setEditText}
                    onRegenerate={handleRegenerate}
                    onRegenerateImage={onRegenerateImage}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* AI重新生成弹窗 */}
      {showRegenModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 w-[480px] shadow-2xl">
            <h3 className="font-bold text-[#1d1d1f] mb-1 text-lg">AI 重新生成</h3>
            <p className="text-sm text-[#86868b] mb-4">章节：{regenTargetTitle}</p>
            <textarea
              value={userIdea}
              onChange={(e) => setUserIdea(e.target.value)}
              placeholder="请输入你的修改想法，AI将根据你的想法重新生成该章节内容..."
              className="w-full min-h-[140px] p-4 border border-gray-200 rounded-xl text-sm text-[#1d1d1f] leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent resize-y placeholder:text-[#c7c7cc]"
              autoFocus
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => { setShowRegenModal(false); setUserIdea(''); }}
                className="flex-1 py-2.5 text-sm bg-gray-100 text-[#1d1d1f] rounded-xl hover:bg-gray-200 transition-colors font-medium"
              >
                取消
              </button>
              <button
                onClick={handleConfirmRegenerate}
                disabled={isRegenLoading || !userIdea.trim()}
                className="flex-1 py-2.5 text-sm text-white rounded-xl hover:opacity-90 transition-all font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                style={{ background: '#0071e3' }}
              >
                {isRegenLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    生成中...
                  </>
                ) : (
                  '确认生成'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* API Key设置弹窗 */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 w-[480px] shadow-2xl">
            <h3 className="font-bold text-[#1d1d1f] mb-1 text-lg">API Key 设置</h3>
            <p className="text-sm text-[#86868b] mb-4">配置API Key后，AI重新生成和图片生成功能可在无后端时使用</p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-[#1d1d1f] mb-1">DeepSeek API Key</label>
              <input
                type="password"
                value={settingsDeepseekKey}
                onChange={(e) => setSettingsDeepseekKey(e.target.value)}
                placeholder="sk-..."
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
              <p className="text-xs text-[#86868b] mt-1">用于AI重新生成文字功能</p>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-[#1d1d1f] mb-1">GRSAI API Key</label>
              <input
                type="password"
                value={settingsGrsaiKey}
                onChange={(e) => setSettingsGrsaiKey(e.target.value)}
                placeholder="sk-..."
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
              <p className="text-xs text-[#86868b] mt-1">用于图片生成功能</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowSettings(false)}
                className="flex-1 py-2.5 text-sm bg-gray-100 text-[#1d1d1f] rounded-xl hover:bg-gray-200 transition-colors font-medium"
              >
                取消
              </button>
              <button
                onClick={handleSaveSettings}
                className="flex-1 py-2.5 text-sm text-white rounded-xl hover:opacity-90 transition-all font-medium"
                style={{ background: '#0071e3' }}
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ContentBlock({ id, content: text, image, tpl, title, editingId, editText, regeneratingId, imageLoading, onStartEdit, onSaveEdit, onCancelEdit, onEditText, onRegenerate, onRegenerateImage }) {
  const isEditing = editingId === id;
  const isRegenerating = regeneratingId === id;
  const isImageLoading = imageLoading?.[id];
  const hasContent = text && text.trim().length > 0;

  if (!hasContent && !image) return null;

  return (
    <div className="mb-6 group relative bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow">
      {/* 配图 + 重新生成按钮 */}
      {image && (
        <div className="rounded-t-xl overflow-hidden border-b border-gray-100 relative group/img">
          <img src={image} alt={title} className="w-full h-44 object-cover" />
          <p className="text-center text-xs text-[#86868b] py-1.5 bg-gray-50">图：{title}</p>
          <button
            onClick={() => onRegenerateImage(id)}
            disabled={isImageLoading}
            className="absolute top-2 right-2 flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-white/80 hover:text-white bg-black/30 hover:bg-black/50 backdrop-blur-sm transition-all opacity-0 group-hover/img:opacity-100 disabled:opacity-50"
          >
            {isImageLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Image className="w-3 h-3" />}
            {isImageLoading ? '生成中...' : '重新生成图片'}
          </button>
        </div>
      )}

      {/* 无图时的生成按钮 */}
      {!image && (
        <div className="px-4 pt-3">
          <button
            onClick={() => onRegenerateImage(id)}
            disabled={isImageLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border border-dashed text-[#86868b] hover:text-[#0071e3] hover:border-blue-300 hover:bg-blue-50 transition-colors disabled:opacity-50"
            style={{ borderColor: tpl.accent + '60' }}
          >
            {isImageLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Image className="w-3.5 h-3.5" />}
            {isImageLoading ? '生成中...' : '生成配图'}
          </button>
        </div>
      )}

      {/* 内容 */}
      {hasContent && (
        <div className="p-4">
          {isEditing ? (
            <div>
              <textarea
                value={editText}
                onChange={(e) => onEditText(e.target.value)}
                className="w-full min-h-[120px] p-3 border border-blue-300 rounded-xl text-sm text-[#1d1d1f] leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-300 resize-y"
              />
              <div className="flex gap-2 mt-2">
                <button onClick={onSaveEdit} className="px-3 py-1.5 text-white text-xs rounded-xl hover:opacity-90" style={{ background: '#0071e3' }}>保存</button>
                <button onClick={onCancelEdit} className="px-3 py-1.5 bg-gray-100 text-[#86868b] text-xs rounded-xl hover:bg-gray-200">取消</button>
              </div>
            </div>
          ) : (
            <div className="whitespace-pre-line text-[#1d1d1f] leading-relaxed text-sm">{text}</div>
          )}
        </div>
      )}

      {/* 操作栏 */}
      {!isEditing && (
        <div className="flex items-center gap-2 px-4 py-2 border-t border-gray-50 bg-gray-50/50 rounded-b-xl opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onStartEdit(id)}
            className="flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border border-gray-200 text-[#86868b] hover:text-[#0071e3] hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <Edit3 className="w-3 h-3" />
            编辑文字
          </button>
          <button
            onClick={() => onRegenerate(id)}
            disabled={isRegenerating}
            className="flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border text-[#86868b] hover:text-amber-600 hover:border-amber-300 hover:bg-amber-50 transition-colors disabled:opacity-50"
            style={{ borderColor: tpl.accent + '40' }}
          >
            {isRegenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <RotateCcw className="w-3 h-3" />}
            AI重新生成文字
          </button>
        </div>
      )}
    </div>
  );
}
