import { useState, useEffect } from 'react';
import HomePage from './pages/HomePage';
import SocraticDialog from './pages/SocraticDialog';
import TemplateSelect from './pages/TemplateSelect';
import PlanWorkspace from './pages/PlanWorkspace';
import { exportToPDF } from './utils/pdfExport.jsx';
import { getThemeColor, inferThemeFromKeyword } from './data/themeColors';

// 页面状态：home -> dialog -> template -> workspace
export default function App() {
  const [page, setPage] = useState('home');
  const [initialInput, setInitialInput] = useState('');
  const [answers, setAnswers] = useState(null);
  const [templateId, setTemplateId] = useState(null);
  const [templateBgImage, setTemplateBgImage] = useState(null);

  // 动态主题色 - 根据templateId或keyword推断
  const [themeColor, setThemeColor] = useState(getThemeColor('professional'));

  // 初始化API Key（从localStorage读取，设置到window全局变量供各模块使用）
  useEffect(() => {
    window.__DEEPSEEK_KEY = localStorage.getItem('deepseek_api_key') || '';
    window.__GRSAI_KEY = localStorage.getItem('grsai_api_key') || '';
  }, []);

  // 当templateId变化时，更新全局主题色
  useEffect(() => {
    if (templateId) {
      setThemeColor(getThemeColor(templateId));
    }
  }, [templateId]);

  // 从首页进入问答页
  const handleStart = (input) => {
    setInitialInput(input);
    // 根据输入关键词预推断主题色
    const inferred = inferThemeFromKeyword(input);
    setTemplateId(inferred);
    setThemeColor(getThemeColor(inferred));
    setPage('dialog');
  };

  // 问答完成，进入模板选择
  const handleDialogComplete = (finalAnswers) => {
    setAnswers(finalAnswers);
    // 根据检测结果更新推断
    if (finalAnswers?.detectedKeyword) {
      const inferred = inferThemeFromKeyword(finalAnswers.detectedKeyword);
      if (!templateId || templateId === inferThemeFromKeyword(initialInput)) {
        setTemplateId(inferred);
        setThemeColor(getThemeColor(inferred));
      }
    }
    setPage('template');
  };

  // 模板选择完成，进入工作台
  const handleTemplateSelect = (selectedTemplate, bgImage) => {
    setTemplateId(selectedTemplate);
    setThemeColor(getThemeColor(selectedTemplate));
    setTemplateBgImage(bgImage);
    setPage('workspace');
  };

  // 返回首页
  const handleBackToHome = () => {
    setPage('home');
    setInitialInput('');
    setAnswers(null);
    setTemplateId(null);
    setTemplateBgImage(null);
    setThemeColor(getThemeColor('professional'));
  };

  // 返回问答页
  const handleBackToDialog = () => {
    setPage('dialog');
  };

  // 返回模板选择页
  const handleBackToTemplate = () => {
    setPage('template');
  };

  // 导出PDF
  const handleExportPDF = async (content, outline, images, tplId, bgImage) => {
    await exportToPDF(content, outline, images, tplId, bgImage);
  };

  switch (page) {
    case 'home':
      return <HomePage onStart={handleStart} />;
    case 'dialog':
      return (
        <SocraticDialog
          initialInput={initialInput}
          onComplete={handleDialogComplete}
          onBack={handleBackToHome}
          themeColor={themeColor}
        />
      );
    case 'template':
      return (
        <TemplateSelect
          answers={answers}
          onSelect={handleTemplateSelect}
          onBack={handleBackToDialog}
          initialTemplateId={templateId}
          themeColor={themeColor}
        />
      );
    case 'workspace':
      return (
        <PlanWorkspace
          answers={answers}
          templateId={templateId}
          templateBgImage={templateBgImage}
          onBack={handleBackToTemplate}
          onExportPDF={handleExportPDF}
          themeColor={themeColor}
        />
      );
    default:
      return <HomePage onStart={handleStart} />;
  }
}
