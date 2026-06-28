import { useState, useEffect, useRef } from 'react';
import { Sparkles, ArrowLeft, ArrowRight, CheckCircle, Lightbulb, SkipForward, BookOpen } from 'lucide-react';
import { generateThemeProposals } from '../data/themeProposals';
import { generateChapterQuestions, CHAPTER_QUESTIONS } from '../data/chapterQuestions';
import { getThemeColor } from '../data/themeColors';

export default function SocraticDialog({ initialInput, onComplete, onBack, themeColor }) {
  const tc = themeColor || getThemeColor('professional');
  const [messages, setMessages] = useState([]);
  const [answers, setAnswers] = useState({});
  const [customInputs, setCustomInputs] = useState({});
  const [isTyping, setIsTyping] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [phase, setPhase] = useState('greeting'); // greeting → theme_select → chapter_qa
  const [themes, setThemes] = useState([]);
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [currentChapterIdx, setCurrentChapterIdx] = useState(0);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [activeQuestions, setActiveQuestions] = useState(null); // 根据选题动态生成的问题
  const chatEndRef = useRef(null);

  // 初始化
  useEffect(() => {
    setAnswers({ rawInput: initialInput });

    setIsTyping(true);
    setTimeout(() => {
      setMessages([
        {
          id: Date.now(),
          type: 'system',
          content: `你输入了"${initialInput}"，这是一个很好的起点！\n\n在开始详细规划之前，我需要先为你生成几条**营销主线选题**。一个好的主线选题是整份方案的灵魂——它决定了你的方案"讲什么故事"、"打什么仗"。\n\n点击下方按钮，让我为你构思几条有实操价值的营销主线。`,
        },
      ]);
      setIsTyping(false);
    }, 600);
  }, [initialInput]);

  // 获取当前问题集（优先使用动态生成的问题）
  const getQuestions = () => activeQuestions || CHAPTER_QUESTIONS;

  // 自动滚动
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // 生成营销主线选题
  const handleGenerateThemes = () => {
    const proposals = generateThemeProposals(initialInput);
    setThemes(proposals);
    setPhase('theme_select');

    setIsTyping(true);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: 'theme_proposals',
          themes: proposals,
        },
      ]);
      setIsTyping(false);
    }, 1000);
  };

  // 选择营销主线
  const handleSelectTheme = (theme) => {
    setSelectedTheme(theme);
    setAnswers((prev) => ({
      ...prev,
      themeTitle: theme.title,
      themeCore: theme.core,
      themeStory: theme.story,
      themeAngle: theme.angle,
      detectedKeyword: theme.keyword,
    }));

    // 根据选题动态生成贴合主题的问题
    const dynamicQuestions = generateChapterQuestions(theme);
    setActiveQuestions(dynamicQuestions);

    setPhase('chapter_qa');

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        type: 'answer',
        content: `我选择：「${theme.title}」`,
      },
    ]);

    // 开始第一章问答
    setTimeout(() => startChapterQA(0), 600);
  };

  // 开始某一章的苏格拉底问答
  const startChapterQA = (chapterIdx) => {
    const chapters = getQuestions();
    if (chapterIdx >= chapters.length) {
      showCompletion();
      return;
    }

    const chapter = chapters[chapterIdx];

    // 显示章节头
    setIsTyping(true);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: 'chapter_header',
          icon: chapter.icon,
          title: chapter.title,
          description: chapter.description,
          chapterIndex: chapterIdx,
          total: chapters.length,
        },
      ]);
      setIsTyping(false);

      // 显示第一个问题
      setTimeout(() => {
        showChapterQuestion(chapterIdx, 0);
      }, 400);
    }, 600);
  };

  const showChapterQuestion = (chapterIdx, qIdx) => {
    const chapter = getQuestions()[chapterIdx];
    if (!chapter || qIdx >= chapter.questions.length) return;

    setIsTyping(true);
    setTimeout(() => {
      const q = chapter.questions[qIdx];
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: 'question',
          questionId: q.id,
          question: q.question,
          options: q.options,
          hint: q.hint,
          allowCustom: q.allowCustom,
          multiSelect: q.multiSelect,
          placeholder: q.placeholder,
          chapterTitle: chapter.title,
        },
      ]);
      setIsTyping(false);
    }, 500);
  };

  // 处理用户回答
  const handleAnswer = (questionId, value) => {
    const newAnswers = { ...answers, [questionId]: value };
    setAnswers(newAnswers);
    setSelectedOptions([]);

    const displayValue = Array.isArray(value) ? value.join('、') : value;
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), type: 'answer', content: displayValue },
    ]);

    // 下一个问题或下一章
    const chapter = getQuestions()[currentChapterIdx];
    const nextQIdx = currentQuestionIdx + 1;

    if (nextQIdx < chapter.questions.length) {
      setCurrentQuestionIdx(nextQIdx);
      setTimeout(() => showChapterQuestion(currentChapterIdx, nextQIdx), 400);
    } else {
      // 当前章节完成，给个反馈，然后下一章
      const nextChapterIdx = currentChapterIdx + 1;
      setCurrentChapterIdx(nextChapterIdx);
      setCurrentQuestionIdx(0);

      setIsTyping(true);
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now(),
            type: 'system',
            content: `✅ "${chapter.title}"部分已完成！\n\n${nextChapterIdx < getQuestions().length ? `接下来进入第${nextChapterIdx + 1}章...` : '所有章节已完成！'}`,
          },
        ]);
        setIsTyping(false);

        if (nextChapterIdx < getQuestions().length) {
          setTimeout(() => startChapterQA(nextChapterIdx), 600);
        } else {
          setTimeout(() => showCompletion(newAnswers), 800);
        }
      }, 600);
    }
  };

  const handleOptionSelect = (option, question) => {
    if (question.multiSelect) {
      const newSelected = selectedOptions.includes(option)
        ? selectedOptions.filter((o) => o !== option)
        : [...selectedOptions, option];
      setSelectedOptions(newSelected);
    } else {
      setSelectedOptions([option]);
      handleAnswer(question.questionId, option);
    }
  };

  const handleMultiSelectConfirm = (question) => {
    if (selectedOptions.length > 0) {
      handleAnswer(question.questionId, selectedOptions);
    }
  };

  const handleCustomSubmit = (question) => {
    const value = (customInputs[question.questionId] || '').trim();
    if (!value) return;
    if (selectedOptions.length > 0) {
      handleAnswer(question.questionId, [...selectedOptions, value]);
    } else {
      handleAnswer(question.questionId, value);
    }
    setCustomInputs((prev) => ({ ...prev, [question.questionId]: '' }));
  };

  const handleSkip = (question) => {
    handleAnswer(question.questionId, '（跳过）');
  };

  const showCompletion = (finalAnswers) => {
    setIsTyping(true);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: 'completion',
          content: `太棒了！所有章节的梳理都已完成！\n\n你的营销主线：「${selectedTheme?.title}」已经非常清晰，每一章的核心逻辑都已确立。\n\n接下来，我将根据你的回答，生成一份完整的数字营销方案：\n\n📋 营销主线贯穿全篇的结构化大纲\n📊 SWOT、PEST等专业分析模型\n💡 每章紧扣主线的策略与创意\n💰 详细的预算分配与KPI体系\n📅 12个月的分阶段执行计划\n\n点击下方按钮，选择模板并生成方案！`,
          answers: finalAnswers || answers,
        },
      ]);
      setIsTyping(false);
    }, 1000);
  };

  // 进度
  const totalQ = getQuestions().reduce((s, c) => s + c.questions.length, 0);
  const answeredCount = Object.keys(answers).filter(
    (k) => !['rawInput', 'detectedKeyword', 'detectedCategory', 'themeTitle', 'themeCore', 'themeStory', 'themeAngle'].includes(k)
  ).length;
  const progress = phase === 'greeting' ? 0 : phase === 'theme_select' ? 5 : Math.round((answeredCount / totalQ) * 95) + 5;

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#f5f5f7' }}>
      {/* Header - Apple style: white/80 backdrop-blur, no border */}
      <header className="sticky top-0 z-10" style={{ backgroundColor: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)' }}>
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <button onClick={onBack} className="flex items-center gap-2 transition-colors" style={{ color: '#86868b' }}>
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">返回</span>
          </button>
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5" style={{ color: tc.primary }} />
            <span className="font-semibold" style={{ color: '#1d1d1f' }}>
              {phase === 'greeting' ? '分析想法' : phase === 'theme_select' ? '选择主线' : '逐章编写'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-24 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: '#e8e8ed' }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(progress, 100)}%`, backgroundColor: tc.primary }}
              />
            </div>
            <span className="text-xs font-medium" style={{ color: '#86868b' }}>{Math.min(progress, 100)}%</span>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
          {messages.map((msg) => {
            // 系统消息
            if (msg.type === 'system') {
              return (
                <div key={msg.id} className="animate-fade-in-up flex justify-start">
                  <div
                    className="max-w-[85%] px-5 py-3.5"
                    style={{
                      backgroundColor: '#ffffff',
                      borderRadius: '18px',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                      color: '#1d1d1f',
                    }}
                  >
                    <p className="whitespace-pre-line leading-relaxed text-[15px]">{msg.content}</p>
                  </div>
                </div>
              );
            }

            // 用户回答
            if (msg.type === 'answer') {
              return (
                <div key={msg.id} className="animate-fade-in-up flex justify-end">
                  <div
                    className="max-w-[85%] px-5 py-3.5"
                    style={{
                      backgroundColor: tc.primary,
                      borderRadius: '18px',
                      color: '#ffffff',
                    }}
                  >
                    <p className="whitespace-pre-line leading-relaxed text-[15px]">{msg.content}</p>
                  </div>
                </div>
              );
            }

            // 营销主线选题 - white cards with subtle shadow, blue accent for selected
            if (msg.type === 'theme_proposals') {
              return (
                <div key={msg.id} className="animate-fade-in-up">
                  <div
                    className="p-5"
                    style={{
                      backgroundColor: '#ffffff',
                      borderRadius: '18px',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                    }}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: tc.light }}>
                        <Lightbulb className="w-4 h-4" style={{ color: tc.primary }} />
                      </div>
                      <div>
                        <h3 className="font-bold" style={{ color: '#1d1d1f' }}>为你构思的营销主线选题</h3>
                        <p className="text-sm" style={{ color: '#86868b' }}>选择一条最能打动你的主线，它将贯穿整个方案</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {msg.themes.map((theme, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSelectTheme(theme)}
                          className="w-full text-left p-4 rounded-xl transition-all group"
                          style={{
                            backgroundColor: '#ffffff',
                            border: '1.5px solid #e8e8ed',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = tc.primary;
                            e.currentTarget.style.backgroundColor = tc.light;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = '#e8e8ed';
                            e.currentTarget.style.backgroundColor = '#ffffff';
                          }}
                        >
                          <div className="flex items-start gap-3">
                            <span className="text-lg font-bold shrink-0" style={{ color: tc.primary }}>
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <div className="flex-1">
                              <h4 className="font-bold mb-1" style={{ color: '#1d1d1f' }}>{theme.title}</h4>
                              <p className="text-sm mb-2" style={{ color: '#86868b' }}>{theme.core}</p>
                              <div className="flex gap-2 flex-wrap">
                                <span className="text-xs px-2.5 py-0.5 rounded-full" style={{ backgroundColor: '#f5f5f7', color: '#1d1d1f' }}>
                                  故事：{theme.story}
                                </span>
                                <span className="text-xs px-2.5 py-0.5 rounded-full" style={{ backgroundColor: tc.light, color: tc.primary }}>
                                  角度：{theme.angle}
                                </span>
                              </div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }

            // 章节头 - white card with left blue accent bar
            if (msg.type === 'chapter_header') {
              return (
                <div key={msg.id} className="animate-fade-in-up">
                  <div
                    className="p-5 flex items-center gap-4"
                    style={{
                      backgroundColor: '#ffffff',
                      borderRadius: '18px',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                      borderLeft: '4px solid tc.primary',
                    }}
                  >
                    <span className="text-2xl">{msg.icon}</span>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-lg" style={{ color: '#1d1d1f' }}>{msg.title}</h3>
                      <p className="text-sm" style={{ color: '#86868b' }}>{msg.description}</p>
                    </div>
                    <span
                      className="text-xs font-medium px-3 py-1 rounded-full shrink-0"
                      style={{ backgroundColor: '#f5f5f7', color: '#86868b' }}
                    >
                      第{msg.chapterIndex + 1}章/共{msg.total}章
                    </span>
                  </div>
                </div>
              );
            }

            // 问题
            if (msg.type === 'question') {
              return (
                <div key={msg.id} className="animate-fade-in-up">
                  <div
                    className="p-5"
                    style={{
                      backgroundColor: '#ffffff',
                      borderRadius: '18px',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                    }}
                  >
                    <div className="flex items-start gap-3 mb-4">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: tc.light }}>
                        <Sparkles className="w-4 h-4" style={{ color: tc.primary }} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium leading-relaxed text-[15px]" style={{ color: '#1d1d1f' }}>{msg.question}</p>
                      </div>
                    </div>

                    {msg.options.length > 0 && (
                      <div className="space-y-2 mb-4">
                        {msg.options.map((opt) => {
                          const isSelected = selectedOptions.includes(opt);
                          return (
                            <button
                              key={opt}
                              onClick={() => handleOptionSelect(opt, msg)}
                              className="w-full text-left px-4 py-3 text-sm transition-all"
                              style={{
                                borderRadius: '12px',
                                border: isSelected ? '2px solid tc.primary' : '1.5px solid #e8e8ed',
                                backgroundColor: isSelected ? tc.light : '#ffffff',
                                color: isSelected ? tc.primary : '#1d1d1f',
                              }}
                            >
                              <div className="flex items-center gap-3">
                                <div
                                  className={`w-5 h-5 flex items-center justify-center shrink-0`}
                                  style={{
                                    borderRadius: msg.multiSelect ? '4px' : '50%',
                                    border: isSelected ? '2px solid tc.primary' : '2px solid #d2d2d7',
                                    backgroundColor: isSelected ? tc.primary : 'transparent',
                                  }}
                                >
                                  {isSelected && <CheckCircle className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />}
                                </div>
                                {opt}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {msg.allowCustom && (
                      <div className="flex gap-2 mb-4">
                        <input
                          type="text"
                          value={customInputs[msg.questionId] || ''}
                          onChange={(e) => setCustomInputs((prev) => ({ ...prev, [msg.questionId]: e.target.value }))}
                          placeholder={msg.placeholder || '输入你的自定义回答...'}
                          className="flex-1 px-4 py-2.5 text-sm focus:outline-none"
                          style={{
                            borderRadius: '12px',
                            border: '1.5px solid #e8e8ed',
                            color: '#1d1d1f',
                          }}
                          onFocus={(e) => { e.target.style.border = '2px solid tc.primary'; }}
                          onBlur={(e) => { e.target.style.border = '1.5px solid #e8e8ed'; }}
                          onKeyDown={(e) => { if (e.key === 'Enter' && (customInputs[msg.questionId] || '').trim()) handleCustomSubmit(msg); }}
                        />
                        <button onClick={() => handleCustomSubmit(msg)} disabled={!(customInputs[msg.questionId] || '').trim()}
                          className="px-5 py-2.5 text-white text-sm font-medium disabled:opacity-40 transition-opacity"
                          style={{
                            backgroundColor: tc.primary,
                            borderRadius: '980px',
                          }}>
                          发送
                        </button>
                      </div>
                    )}

                    {msg.multiSelect && selectedOptions.length > 0 && (
                      <button onClick={() => handleMultiSelectConfirm(msg)}
                        className="w-full py-3 text-white font-medium mb-4 transition-opacity"
                        style={{
                          backgroundColor: tc.primary,
                          borderRadius: '980px',
                        }}>
                        确认选择（已选 {selectedOptions.length} 项）
                      </button>
                    )}

                    {msg.options.length === 0 && !msg.allowCustom && (
                      <div className="flex gap-2 mb-4">
                        <input
                          type="text"
                          value={customInputs[msg.questionId] || ''}
                          onChange={(e) => setCustomInputs((prev) => ({ ...prev, [msg.questionId]: e.target.value }))}
                          placeholder={msg.placeholder || '请输入你的回答...'}
                          className="flex-1 px-4 py-2.5 text-sm focus:outline-none"
                          style={{
                            borderRadius: '12px',
                            border: '1.5px solid #e8e8ed',
                            color: '#1d1d1f',
                          }}
                          onFocus={(e) => { e.target.style.border = '2px solid tc.primary'; }}
                          onBlur={(e) => { e.target.style.border = '1.5px solid #e8e8ed'; }}
                          onKeyDown={(e) => { if (e.key === 'Enter' && (customInputs[msg.questionId] || '').trim()) { handleAnswer(msg.questionId, (customInputs[msg.questionId] || '').trim()); setCustomInputs((prev) => ({ ...prev, [msg.questionId]: '' })); } }}
                        />
                        <button
                          onClick={() => { const val = (customInputs[msg.questionId] || '').trim(); if (val) { handleAnswer(msg.questionId, val); setCustomInputs((prev) => ({ ...prev, [msg.questionId]: '' })); } }}
                          disabled={!(customInputs[msg.questionId] || '').trim()}
                          className="px-5 py-2.5 text-white text-sm font-medium disabled:opacity-40 transition-opacity"
                          style={{
                            backgroundColor: tc.primary,
                            borderRadius: '980px',
                          }}>
                          发送
                        </button>
                      </div>
                    )}

                    {msg.hint && (
                      <div className="flex items-start gap-2 px-4 py-3" style={{ backgroundColor: '#f5f5f7', borderRadius: '12px' }}>
                        <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" style={{ color: '#86868b' }} />
                        <p className="text-sm" style={{ color: '#86868b' }}>{msg.hint}</p>
                      </div>
                    )}

                    <div className="flex justify-end mt-3">
                      <button onClick={() => handleSkip(msg)} className="flex items-center gap-1 text-xs transition-colors" style={{ color: '#86868b' }}>
                        <SkipForward className="w-3.5 h-3.5" />
                        跳过此题
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            // 完成 - white bg with blue accent, NOT gradient
            if (msg.type === 'completion') {
              return (
                <div key={msg.id} className="animate-fade-in-up">
                  <div
                    className="p-8 text-center"
                    style={{
                      backgroundColor: '#ffffff',
                      borderRadius: '18px',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                      borderTop: '4px solid tc.primary',
                    }}
                  >
                    <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: tc.light }}>
                      <CheckCircle className="w-8 h-8" style={{ color: tc.primary }} />
                    </div>
                    <p className="whitespace-pre-line leading-relaxed mb-6 text-[15px]" style={{ color: '#1d1d1f' }}>{msg.content}</p>
                    <button
                      onClick={() => onComplete(msg.answers)}
                      className="px-8 py-3.5 text-white font-semibold text-lg transition-opacity inline-flex items-center gap-2"
                      style={{
                        backgroundColor: tc.primary,
                        borderRadius: '980px',
                      }}
                    >
                      选择模板并生成方案
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              );
            }

            return null;
          })}

          {isTyping && (
            <div className="animate-fade-in-up flex justify-start">
              <div
                className="px-5 py-4"
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '18px',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                }}
              >
                <div className="flex gap-1.5">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </div>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Bottom Action - Apple style clean bar */}
      <div className="p-4" style={{ backgroundColor: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)' }}>
        <div className="max-w-3xl mx-auto flex justify-center">
          {phase === 'greeting' && !isTyping && messages.length > 0 && (
            <button onClick={handleGenerateThemes}
              className="px-8 py-3 text-white font-medium inline-flex items-center gap-2 transition-opacity"
              style={{
                backgroundColor: tc.primary,
                borderRadius: '980px',
              }}>
              <BookOpen className="w-4 h-4" />
              生成营销主线选题
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
