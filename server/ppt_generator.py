"""
PPT生成器 - 参考金钩湛韵队国赛获奖PPT风格
核心设计语言：
- 全幅主题背景图贯穿全篇（半透明遮罩保证可读性）
- 中文数字章节封面（壹贰叁肆伍陆柒捌玖拾）
- 每页多图布局（背景图+内容配图+装饰图）
- 图文对应，精炼展示，立意高远
- WPS兼容（彻底删除<a:ln>元素）
"""

import os
import io
import tempfile
import base64
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml.ns import qn
from lxml import etree

# 中文数字映射
CN_NUMERALS = ['壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖', '拾']

# 模板配色系统
TEMPLATE_COLORS = {
    'professional': {
        'primary': RGBColor(0x4F, 0x46, 0xE5), 'secondary': RGBColor(0x7C, 0x3A, 0xED),
        'accent': RGBColor(0x63, 0x66, 0xF1), 'bg_light': RGBColor(0xEE, 0xF2, 0xFF),
        'text_dark': RGBColor(0x1E, 0x1B, 0x4B), 'text_gray': RGBColor(0x64, 0x74, 0x8B),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0x4F, 0x46, 0xE5), 'gradient_end': RGBColor(0x7C, 0x3A, 0xED),
        'deco': RGBColor(0xC7, 0xD2, 0xFE), 'section_bg': RGBColor(0xF5, 0xF3, 0xFF),
    },
    'ink_wash': {
        'primary': RGBColor(0x78, 0x71, 0x6C), 'secondary': RGBColor(0xB4, 0x56, 0x09),
        'accent': RGBColor(0x92, 0x9A, 0x95), 'bg_light': RGBColor(0xF5, 0xF0, 0xEB),
        'text_dark': RGBColor(0x1C, 0x19, 0x17), 'text_gray': RGBColor(0x5C, 0x57, 0x52),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0x29, 0x25, 0x24), 'gradient_end': RGBColor(0x92, 0x4A, 0x0E),
        'deco': RGBColor(0xD6, 0xD3, 0xD1), 'section_bg': RGBColor(0xFA, 0xF9, 0xF7),
    },
    'palace_red': {
        'primary': RGBColor(0x99, 0x1B, 0x1B), 'secondary': RGBColor(0xCA, 0x8A, 0x04),
        'accent': RGBColor(0xDC, 0x26, 0x26), 'bg_light': RGBColor(0xFE, 0xF2, 0xF2),
        'text_dark': RGBColor(0x45, 0x0A, 0x0A), 'text_gray': RGBColor(0x99, 0x1B, 0x1B),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0x99, 0x1B, 0x1B), 'gradient_end': RGBColor(0xCA, 0x8A, 0x04),
        'deco': RGBColor(0xFE, 0xCA, 0xA8), 'section_bg': RGBColor(0xFD, 0xF2, 0xF0),
    },
    'celadon': {
        'primary': RGBColor(0x0F, 0x76, 0x6E), 'secondary': RGBColor(0x04, 0x78, 0x57),
        'accent': RGBColor(0x14, 0xB8, 0xA6), 'bg_light': RGBColor(0xEC, 0xFD, 0xF5),
        'text_dark': RGBColor(0x02, 0x2C, 0x22), 'text_gray': RGBColor(0x06, 0x5F, 0x46),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0x0F, 0x76, 0x6E), 'gradient_end': RGBColor(0x04, 0x78, 0x57),
        'deco': RGBColor(0x99, 0xF6, 0xE4), 'section_bg': RGBColor(0xF0, 0xFD, 0xFA),
    },
    'brocade': {
        'primary': RGBColor(0x6B, 0x21, 0xA8), 'secondary': RGBColor(0xBE, 0x18, 0x5D),
        'accent': RGBColor(0xA8, 0x55, 0xF7), 'bg_light': RGBColor(0xFA, 0xF5, 0xFF),
        'text_dark': RGBColor(0x3B, 0x07, 0x64), 'text_gray': RGBColor(0x7E, 0x22, 0xCE),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0x6B, 0x21, 0xA8), 'gradient_end': RGBColor(0xBE, 0x18, 0x5D),
        'deco': RGBColor(0xE9, 0xD5, 0xFF), 'section_bg': RGBColor(0xFA, 0xF5, 0xFF),
    },
    'ink_gold': {
        'primary': RGBColor(0xD9, 0x77, 0x06), 'secondary': RGBColor(0x1F, 0x1F, 0x1F),
        'accent': RGBColor(0xF5, 0x9E, 0x0B), 'bg_light': RGBColor(0x1C, 0x1C, 0x1C),
        'text_dark': RGBColor(0xFF, 0xFF, 0xFF), 'text_gray': RGBColor(0xA0, 0xA0, 0xA0),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0x17, 0x17, 0x17), 'gradient_end': RGBColor(0xD9, 0x77, 0x06),
        'deco': RGBColor(0x4B, 0x4B, 0x4B), 'section_bg': RGBColor(0x26, 0x26, 0x26),
    },
    'silk_dream': {
        'primary': RGBColor(0xDB, 0x27, 0x77), 'secondary': RGBColor(0xA8, 0x54, 0xF7),
        'accent': RGBColor(0xF4, 0x7E, 0xB8), 'bg_light': RGBColor(0xFD, 0xF2, 0xF8),
        'text_dark': RGBColor(0x83, 0x1D, 0x5B), 'text_gray': RGBColor(0xBE, 0x18, 0x5D),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0xDB, 0x27, 0x77), 'gradient_end': RGBColor(0xA8, 0x54, 0xF7),
        'deco': RGBColor(0xFC, 0xE7, 0xF3), 'section_bg': RGBColor(0xFD, 0xF2, 0xF8),
    },
    'tea_green': {
        'primary': RGBColor(0x15, 0x6E, 0x03), 'secondary': RGBColor(0x4D, 0x7C, 0x0F),
        'accent': RGBColor(0x65, 0xA3, 0x0D), 'bg_light': RGBColor(0xF0, 0xFD, 0xF4),
        'text_dark': RGBColor(0x05, 0x2E, 0x16), 'text_gray': RGBColor(0x15, 0x6E, 0x03),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0x15, 0x6E, 0x03), 'gradient_end': RGBColor(0x4D, 0x7C, 0x0F),
        'deco': RGBColor(0xBB, 0xF7, 0xD0), 'section_bg': RGBColor(0xF0, 0xFD, 0xF4),
    },
    'dark_tea': {
        'primary': RGBColor(0x92, 0x4A, 0x0E), 'secondary': RGBColor(0x9A, 0x34, 0x12),
        'accent': RGBColor(0xB4, 0x56, 0x09), 'bg_light': RGBColor(0xFF, 0xFB, 0xEB),
        'text_dark': RGBColor(0x43, 0x1C, 0x07), 'text_gray': RGBColor(0x78, 0x35, 0x0F),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0x92, 0x4A, 0x0E), 'gradient_end': RGBColor(0x9A, 0x34, 0x12),
        'deco': RGBColor(0xFE, 0xD7, 0xAA), 'section_bg': RGBColor(0xFF, 0xFB, 0xEB),
    },
    'blue_white': {
        'primary': RGBColor(0x1E, 0x40, 0xAF), 'secondary': RGBColor(0x38, 0xBF, 0xF8),
        'accent': RGBColor(0x3B, 0x82, 0xF6), 'bg_light': RGBColor(0xEF, 0xF6, 0xFF),
        'text_dark': RGBColor(0x0A, 0x21, 0x5A), 'text_gray': RGBColor(0x1E, 0x40, 0xAF),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0x1E, 0x40, 0xAF), 'gradient_end': RGBColor(0x38, 0xBF, 0xF8),
        'deco': RGBColor(0xBF, 0xDB, 0xFE), 'section_bg': RGBColor(0xEF, 0xF6, 0xFF),
    },
    'kiln_fire': {
        'primary': RGBColor(0xC2, 0x41, 0x0C), 'secondary': RGBColor(0xDC, 0x26, 0x26),
        'accent': RGBColor(0xEA, 0x58, 0x0C), 'bg_light': RGBColor(0xFF, 0xF7, 0xED),
        'text_dark': RGBColor(0x43, 0x14, 0x08), 'text_gray': RGBColor(0x9A, 0x34, 0x12),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0xC2, 0x41, 0x0C), 'gradient_end': RGBColor(0xDC, 0x26, 0x26),
        'deco': RGBColor(0xFE, 0xD7, 0xAA), 'section_bg': RGBColor(0xFF, 0xF7, 0xED),
    },
    'aged_gold': {
        'primary': RGBColor(0x92, 0x4A, 0x0E), 'secondary': RGBColor(0xCA, 0x8A, 0x04),
        'accent': RGBColor(0xE5, 0x9D, 0x0B), 'bg_light': RGBColor(0xFF, 0xFB, 0xEB),
        'text_dark': RGBColor(0x43, 0x1C, 0x07), 'text_gray': RGBColor(0x78, 0x35, 0x0F),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0x92, 0x4A, 0x0E), 'gradient_end': RGBColor(0xCA, 0x8A, 0x04),
        'deco': RGBColor(0xFE, 0xD7, 0xAA), 'section_bg': RGBColor(0xFF, 0xFB, 0xEB),
    },
    'night_brew': {
        'primary': RGBColor(0x37, 0x30, 0xA3), 'secondary': RGBColor(0x25, 0x63, 0xEB),
        'accent': RGBColor(0x6D, 0x5C, 0xFA), 'bg_light': RGBColor(0xEE, 0xF2, 0xFF),
        'text_dark': RGBColor(0x1E, 0x1B, 0x4B), 'text_gray': RGBColor(0x43, 0x3D, 0xCA),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0x31, 0x2E, 0x81), 'gradient_end': RGBColor(0x25, 0x63, 0xEB),
        'deco': RGBColor(0xA5, 0xB4, 0xFC), 'section_bg': RGBColor(0xEE, 0xF2, 0xFF),
    },
    'spice_red': {
        'primary': RGBColor(0xDC, 0x26, 0x26), 'secondary': RGBColor(0xF9, 0x73, 0x16),
        'accent': RGBColor(0xEF, 0x44, 0x44), 'bg_light': RGBColor(0xFE, 0xF2, 0xF2),
        'text_dark': RGBColor(0x45, 0x0A, 0x0A), 'text_gray': RGBColor(0xDC, 0x26, 0x26),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0xDC, 0x26, 0x26), 'gradient_end': RGBColor(0xF9, 0x73, 0x16),
        'deco': RGBColor(0xFE, 0xCA, 0xA8), 'section_bg': RGBColor(0xFE, 0xF2, 0xF2),
    },
    'harvest_gold': {
        'primary': RGBColor(0xCA, 0x8A, 0x04), 'secondary': RGBColor(0xD9, 0x77, 0x06),
        'accent': RGBColor(0xE5, 0x9D, 0x0B), 'bg_light': RGBColor(0xFF, 0xFB, 0xEB),
        'text_dark': RGBColor(0x43, 0x1C, 0x07), 'text_gray': RGBColor(0x92, 0x4A, 0x0E),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0xCA, 0x8A, 0x04), 'gradient_end': RGBColor(0xD9, 0x77, 0x06),
        'deco': RGBColor(0xFE, 0xF0, 0x8A), 'section_bg': RGBColor(0xFF, 0xFB, 0xEB),
    },
    'fresh_green': {
        'primary': RGBColor(0x16, 0xA3, 0x4A), 'secondary': RGBColor(0x05, 0x96, 0x69),
        'accent': RGBColor(0x34, 0xD3, 0x99), 'bg_light': RGBColor(0xEC, 0xFD, 0xF5),
        'text_dark': RGBColor(0x02, 0x2C, 0x22), 'text_gray': RGBColor(0x06, 0x5F, 0x46),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0x16, 0xA3, 0x4A), 'gradient_end': RGBColor(0x05, 0x96, 0x69),
        'deco': RGBColor(0xA7, 0xF3, 0xD0), 'section_bg': RGBColor(0xEC, 0xFD, 0xF5),
    },
    'mountain_mist': {
        'primary': RGBColor(0x33, 0x4E, 0x68), 'secondary': RGBColor(0x10, 0xB9, 0x81),
        'accent': RGBColor(0x64, 0x74, 0x8B), 'bg_light': RGBColor(0xF1, 0xF5, 0xF9),
        'text_dark': RGBColor(0x0F, 0x17, 0x2A), 'text_gray': RGBColor(0x47, 0x55, 0x69),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0x33, 0x4E, 0x68), 'gradient_end': RGBColor(0x10, 0xB9, 0x81),
        'deco': RGBColor(0xCB, 0xD5, 0xE1), 'section_bg': RGBColor(0xF1, 0xF5, 0xF9),
    },
    'creative_orient': {
        'primary': RGBColor(0xB9, 0x1C, 0x1C), 'secondary': RGBColor(0xD9, 0x77, 0x06),
        'accent': RGBColor(0xDC, 0x26, 0x26), 'bg_light': RGBColor(0xFE, 0xF2, 0xF2),
        'text_dark': RGBColor(0x45, 0x0A, 0x0A), 'text_gray': RGBColor(0x99, 0x1B, 0x1B),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0xB9, 0x1C, 0x1C), 'gradient_end': RGBColor(0xD9, 0x77, 0x06),
        'deco': RGBColor(0xFE, 0xCA, 0xA8), 'section_bg': RGBColor(0xFD, 0xF2, 0xF0),
    },
    'fresh_modern': {
        'primary': RGBColor(0x05, 0x96, 0x69), 'secondary': RGBColor(0x14, 0xB8, 0xA6),
        'accent': RGBColor(0x10, 0xB9, 0x81), 'bg_light': RGBColor(0xEC, 0xFD, 0xF5),
        'text_dark': RGBColor(0x02, 0x2C, 0x22), 'text_gray': RGBColor(0x06, 0x5F, 0x46),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0x05, 0x96, 0x69), 'gradient_end': RGBColor(0x14, 0xB8, 0xA6),
        'deco': RGBColor(0x99, 0xF6, 0xE4), 'section_bg': RGBColor(0xEC, 0xFD, 0xF5),
    },
    'dark_luxury': {
        'primary': RGBColor(0xD9, 0x77, 0x06), 'secondary': RGBColor(0x1F, 0x1F, 0x1F),
        'accent': RGBColor(0xF5, 0x9E, 0x0B), 'bg_light': RGBColor(0x1C, 0x1C, 0x1C),
        'text_dark': RGBColor(0xFF, 0xFF, 0xFF), 'text_gray': RGBColor(0xA0, 0xA0, 0xA0),
        'white': RGBColor(0xFF, 0xFF, 0xFF),
        'gradient_start': RGBColor(0x17, 0x17, 0x17), 'gradient_end': RGBColor(0xD9, 0x77, 0x06),
        'deco': RGBColor(0x4B, 0x4B, 0x4B), 'section_bg': RGBColor(0x26, 0x26, 0x26),
    },
}

# 存储图片临时文件路径，用于清理
_image_tmp_files = []


def _cleanup_images():
    """清理图片临时文件"""
    for f in _image_tmp_files:
        try:
            if os.path.exists(f):
                os.unlink(f)
        except Exception:
            pass
    _image_tmp_files.clear()


def _save_data_url_to_temp(data_url):
    """将前端传来的data URL保存为临时文件，返回文件路径供python-pptx使用"""
    if not data_url or not data_url.startswith('data:'):
        return None
    try:
        header, b64data = data_url.split(',', 1)
        if 'image/png' in header:
            ext = '.png'
        elif 'image/jpeg' in header or 'image/jpg' in header:
            ext = '.jpg'
        elif 'image/webp' in header:
            ext = '.webp'
        else:
            ext = '.png'
        img_bytes = base64.b64decode(b64data)
        tmp = tempfile.NamedTemporaryFile(delete=False, suffix=ext)
        tmp.write(img_bytes)
        tmp.close()
        _image_tmp_files.append(tmp.name)
        return tmp.name
    except Exception as e:
        print(f"Failed to save data URL: {e}")
        return None


def _remove_line_from_shape(shape):
    """彻底移除shape的线框 - WPS兼容"""
    sp = shape._element
    spPr = sp.find(qn('p:spPr'))
    if spPr is not None:
        ln = spPr.find(qn('a:ln'))
        if ln is not None:
            spPr.remove(ln)
    style = sp.find(qn('p:style'))
    if style is not None:
        lnRef = style.find(qn('a:lnRef'))
        if lnRef is not None:
            lnRef.set('idx', '0')


def _add_bg_rect(slide, color, left, top, width, height, transparency=0):
    """添加无边框背景矩形，支持透明度（0=不透明, 100=全透明）"""
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, left, top, width, height)
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    _remove_line_from_shape(shape)
    if transparency > 0:
        _set_shape_transparency(shape, transparency)
    return shape


def _set_shape_transparency(shape, alpha_pct):
    """设置形状填充透明度（0=不透明, 100=全透明）"""
    sp = shape._element
    spPr = sp.find(qn('p:spPr'))
    if spPr is None:
        return
    solidFill = spPr.find(qn('a:solidFill'))
    if solidFill is None:
        return
    srgbClr = solidFill.find(qn('a:srgbClr'))
    if srgbClr is None:
        return
    for existing in srgbClr.findall(qn('a:alpha')):
        srgbClr.remove(existing)
    alpha = etree.SubElement(srgbClr, qn('a:alpha'))
    alpha.set('val', str(int((100 - alpha_pct) * 1000)))


def _add_deco_circle(slide, color, left, top, size, transparency=0):
    """添加装饰圆形"""
    shape = slide.shapes.add_shape(MSO_SHAPE.OVAL, left, top, size, size)
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    _remove_line_from_shape(shape)
    if transparency > 0:
        _set_shape_transparency(shape, transparency)
    return shape


def _add_text(slide, left, top, width, height, text, font_size=14, bold=False,
              color=RGBColor(0, 0, 0), align=PP_ALIGN.LEFT, line_spacing=None):
    """添加文本框"""
    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = True
    lines = text.split('\n')
    for i, line in enumerate(lines):
        if i == 0:
            p = tf.paragraphs[0]
        else:
            p = tf.add_paragraph()
        p.text = line
        p.font.size = Pt(font_size)
        p.font.bold = bold
        p.font.color.rgb = color
        p.alignment = align
        if line_spacing:
            p.space_after = Pt(2)
            p.line_spacing = Pt(font_size * line_spacing)


def _add_image_to_slide(slide, img_path, left, top, width, height):
    """将图片文件添加到幻灯片"""
    try:
        if img_path and os.path.exists(img_path):
            slide.shapes.add_picture(img_path, left, top, width, height)
            return True
    except Exception as e:
        print(f"Failed to add image: {e}")
    return False


def _extract_key_points(text, max_points=6, max_chars=500):
    """从长文本中提取核心要点，用于PPT展示"""
    if not text or len(text.strip()) < 20:
        return text or ''
    lines = text.split('\n')
    points = []
    total_chars = 0
    for line in lines:
        line = line.strip()
        if not line:
            continue
        if any(marker in line for marker in ['：', ':', '—', '·', '►', '●', '◆', '★', '|']):
            clean = line.lstrip('►●◆★· ').strip()
            if 5 < len(clean) < 200:
                points.append(clean)
                total_chars += len(clean)
                if total_chars >= max_chars or len(points) >= max_points:
                    break
    if not points:
        for line in lines:
            line = line.strip()
            if not line or len(line) < 5:
                continue
            if len(line) > 200:
                line = line[:200] + '...'
            points.append(line)
            total_chars += len(line)
            if total_chars >= max_chars or len(points) >= max_points:
                break
    if not points:
        return text[:max_chars] + ('...' if len(text) > max_chars else '')
    return '\n'.join(points)


def _add_slide_bg(slide, prs, colors, bg_image_path=None):
    """为幻灯片添加背景：全幅背景图+半透明遮罩，或纯色背景
    
    参考金钩PPT的设计：每页都有主题背景图，叠加半透明遮罩保证文字可读性
    """
    if bg_image_path:
        # 全幅背景图
        _add_image_to_slide(slide, bg_image_path, 0, 0, prs.slide_width, prs.slide_height)
        # 半透明遮罩（主题色，85%透明度 → 15%不透明度）
        _add_bg_rect(slide, colors['primary'], 0, 0, prs.slide_width, prs.slide_height, transparency=85)
    else:
        # 纯色背景
        bg = slide.background
        bg.fill.solid()
        bg.fill.fore_color.rgb = colors['section_bg']


def _add_common_deco(slide, prs, colors):
    """添加页面通用装饰元素（参考金钩PPT：每页一致的装饰体系）
    
    - 左侧主题色带
    - 顶部装饰条
    - 右下角装饰圆
    - 页脚
    """
    # 左侧主题色带
    _add_bg_rect(slide, colors['primary'], 0, 0, Inches(0.3), prs.slide_height)
    # 顶部装饰条
    _add_bg_rect(slide, colors['accent'], Inches(0.3), 0, prs.slide_width - Inches(0.3), Inches(0.05))
    # 右下角装饰圆（半透明）
    _add_deco_circle(slide, colors['deco'], Inches(11.5), Inches(5.5), Inches(2.2), transparency=60)
    _add_deco_circle(slide, colors['deco'], Inches(12.2), Inches(6.3), Inches(1.4), transparency=70)


def _make_cover(prs, colors, project_name, theme_title, bg_image_path=None, section_img_path=None):
    """封面页 - 参考金钩PPT：多图叠加+大标题+营销主线"""
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    # 全幅背景
    if bg_image_path:
        _add_image_to_slide(slide, bg_image_path, 0, 0, prs.slide_width, prs.slide_height)
        _add_bg_rect(slide, colors['gradient_start'], 0, 0, prs.slide_width, prs.slide_height, transparency=50)
    else:
        _add_bg_rect(slide, colors['gradient_start'], 0, 0, prs.slide_width, prs.slide_height)

    # 右侧产品/主题配图（如有）
    if section_img_path:
        _add_image_to_slide(slide, section_img_path, Inches(8.5), Inches(0.8), Inches(4.5), Inches(4.5))

    # 装饰圆
    _add_deco_circle(slide, colors['deco'], Inches(10.0), Inches(-0.8), Inches(3.5), transparency=50)
    _add_deco_circle(slide, colors['deco'], Inches(-1.5), Inches(4.5), Inches(3.0), transparency=50)

    # 主标题
    _add_text(slide, Inches(1.2), Inches(1.5), Inches(7.5), Inches(2.0),
              project_name, font_size=42, bold=True, color=colors['white'], align=PP_ALIGN.LEFT)

    # 副标题
    _add_text(slide, Inches(1.2), Inches(3.5), Inches(7.5), Inches(0.7),
              '全链路数字营销方案', font_size=24, color=RGBColor(0xDD, 0xDD, 0xFF), align=PP_ALIGN.LEFT)

    # 营销主线
    if theme_title:
        _add_text(slide, Inches(1.2), Inches(4.3), Inches(7.5), Inches(0.5),
                  f'营销主线：{theme_title}', font_size=16, color=RGBColor(0xBB, 0xBB, 0xFF), align=PP_ALIGN.LEFT)

    # 分隔线
    _add_bg_rect(slide, colors['accent'], Inches(1.2), Inches(5.1), Inches(4), Inches(0.03))

    # 赛事信息
    _add_text(slide, Inches(1.2), Inches(5.5), Inches(7.5), Inches(0.4),
              '全国高校商业精英挑战赛 · 数字营销赛道', font_size=13,
              color=RGBColor(0x99, 0x99, 0xCC), align=PP_ALIGN.LEFT)


def _make_toc(prs, colors, outline, theme_title, bg_image_path=None):
    """目录页 - 参考金钩PPT：左侧引言+右侧章节导航"""
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    _add_slide_bg(slide, prs, colors, bg_image_path)
    _add_common_deco(slide, prs, colors)

    # 目录标题
    _add_text(slide, Inches(0.8), Inches(0.35), Inches(5), Inches(0.8),
              '目 录', font_size=34, bold=True, color=colors['text_dark'])
    _add_bg_rect(slide, colors['accent'], Inches(0.8), Inches(1.05), Inches(1.8), Inches(0.04))

    # 左侧引言文字
    if theme_title:
        intro_text = f'以「{theme_title}」为主线，构建从文化认同到消费行动的完整闭环'
        _add_text(slide, Inches(0.8), Inches(1.4), Inches(4.5), Inches(1.2),
                  intro_text, font_size=13, color=colors['text_gray'], line_spacing=1.6)

    # 右侧章节列表
    section_num = 0
    for section in outline:
        if section['id'] in ('cover', 'toc'):
            continue
        section_num += 1
        y_pos = Inches(0.6 + (section_num - 1) * 0.6)
        if y_pos > Inches(6.5):
            break
        # 中文数字编号
        cn_num = CN_NUMERALS[section_num - 1] if section_num <= len(CN_NUMERALS) else str(section_num)
        _add_text(slide, Inches(6.0), y_pos, Inches(0.8), Inches(0.4),
                  cn_num, font_size=20, bold=True, color=colors['primary'])
        # 章节标题
        _add_text(slide, Inches(6.9), y_pos, Inches(5.5), Inches(0.4),
                  section['title'], font_size=16, color=colors['text_dark'])
        # 分隔线
        _add_bg_rect(slide, colors['deco'], Inches(6.0), Inches(y_pos.inches + 0.45), Inches(6.5), Inches(0.01))


def _make_section_divider(prs, colors, section, section_num, theme_title,
                          bg_image_path=None, section_img_path=None):
    """章节封面页 - 参考金钩PPT：左侧中文数字+右侧章节标题+子章节列表
    
    金钩PPT的章节封面非常醒目：
    - 左侧大号中文数字（壹贰叁肆伍陆）
    - 右侧章节标题+子章节列表
    - 背景图+半透明遮罩
    - 装饰圆
    """
    slide = prs.slides.add_slide(prs.slide_layouts[6])

    # 全幅背景图
    if section_img_path:
        _add_image_to_slide(slide, section_img_path, 0, 0, prs.slide_width, prs.slide_height)
    elif bg_image_path:
        _add_image_to_slide(slide, bg_image_path, 0, 0, prs.slide_width, prs.slide_height)

    # 左侧半透明色块（放中文数字）
    _add_bg_rect(slide, colors['primary'], 0, 0, Inches(5.5), prs.slide_height, transparency=25)

    # 右侧浅色遮罩
    _add_bg_rect(slide, colors['section_bg'], Inches(5.5), 0, Inches(7.833), prs.slide_height, transparency=40)

    # 左侧装饰圆
    _add_deco_circle(slide, colors['deco'], Inches(-1.0), Inches(4.5), Inches(3.0), transparency=60)
    _add_deco_circle(slide, colors['deco'], Inches(1.5), Inches(-1.0), Inches(2.0), transparency=70)

    # 中文数字（大号）
    cn_num = CN_NUMERALS[section_num - 1] if section_num <= len(CN_NUMERALS) else str(section_num)
    _add_text(slide, Inches(0.5), Inches(1.5), Inches(4.5), Inches(2.0),
              cn_num, font_size=96, bold=True, color=colors['white'], align=PP_ALIGN.CENTER)

    # 章节英文标注
    en_map = {
        0: 'SUMMARY', 1: 'INTRODUCTION', 2: 'ENTERPRISE', 3: 'MARKET',
        4: 'STRATEGY', 5: 'CREATIVE', 6: 'EXECUTION', 7: 'EVALUATION',
        8: 'RISK', 9: 'APPENDIX'
    }
    en_label = en_map.get(section_num - 1, f'PART {section_num}')
    _add_text(slide, Inches(0.5), Inches(3.3), Inches(4.5), Inches(0.4),
              en_label, font_size=12, color=RGBColor(0xCC, 0xCC, 0xFF), align=PP_ALIGN.CENTER)

    # 左侧分隔线
    _add_bg_rect(slide, colors['accent'], Inches(1.5), Inches(4.0), Inches(2.5), Inches(0.03))

    # 营销主线（左侧底部）
    if theme_title:
        _add_text(slide, Inches(0.5), Inches(4.3), Inches(4.5), Inches(0.3),
                  f'营销主线：{theme_title}', font_size=10,
                  color=RGBColor(0xAA, 0xAA, 0xDD), align=PP_ALIGN.CENTER)

    # 右侧章节标题
    _add_text(slide, Inches(6.2), Inches(1.5), Inches(6.5), Inches(1.0),
              section['title'], font_size=36, bold=True, color=colors['text_dark'])

    # 右侧分隔线
    _add_bg_rect(slide, colors['accent'], Inches(6.2), Inches(2.5), Inches(2.5), Inches(0.04))

    # 子章节列表
    if section.get('children'):
        for idx, child in enumerate(section['children']):
            y = Inches(2.9 + idx * 0.55)
            if y > Inches(6.0):
                break
            # 子章节编号圆点
            dot = slide.shapes.add_shape(MSO_SHAPE.OVAL, Inches(6.2), y + Inches(0.08), Inches(0.2), Inches(0.2))
            dot.fill.solid()
            dot.fill.fore_color.rgb = colors['accent']
            _remove_line_from_shape(dot)
            # 子章节标题
            _add_text(slide, Inches(6.6), y, Inches(6.0), Inches(0.4),
                      child['title'], font_size=15, color=colors['text_dark'])

    # 右侧装饰圆
    _add_deco_circle(slide, colors['deco'], Inches(11.5), Inches(5.5), Inches(2.0), transparency=70)


def _make_content_slide(prs, title, text_content, colors, image_path=None,
                        section_num='', child_num='', bg_image_path=None,
                        layout='left_text'):
    """内容页 - 参考金钩PPT：背景图+半透明遮罩+图文混排
    
    layout: 'left_text'（左文右图）, 'full_text'（全文字）, 'two_col'（双栏）
    """
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    _add_slide_bg(slide, prs, colors, bg_image_path)
    _add_common_deco(slide, prs, colors)

    # 编号标签
    if section_num:
        num_text = f'{section_num}.{child_num}' if child_num else str(section_num)
        _add_text(slide, Inches(0.6), Inches(0.15), Inches(1.5), Inches(0.3),
                  num_text, font_size=11, bold=True, color=colors['accent'])

    # 标题
    _add_text(slide, Inches(0.6), Inches(0.35), Inches(8), Inches(0.6),
              title, font_size=22, bold=True, color=colors['text_dark'])

    # 标题下分隔线
    _add_bg_rect(slide, colors['accent'], Inches(0.6), Inches(0.9), Inches(2.0), Inches(0.04))

    # 提取核心要点
    key_points = _extract_key_points(text_content)

    if layout == 'left_text' and image_path:
        # === 左文右图布局（参考金钩PPT核心内容页） ===
        # 左侧内容卡片（半透明白色背景）
        _add_bg_rect(slide, colors['white'], Inches(0.5), Inches(1.1), Inches(7.5), Inches(5.8), transparency=15)
        _add_text(slide, Inches(0.8), Inches(1.3), Inches(6.8), Inches(5.3),
                  key_points, font_size=12, color=colors['text_gray'], line_spacing=1.7)
        # 右侧图片
        _add_image_to_slide(slide, image_path, Inches(8.5), Inches(1.1), Inches(4.3), Inches(4.3))
        # 图片角注
        _add_text(slide, Inches(8.5), Inches(5.5), Inches(4.3), Inches(0.3),
                  f'图：{title}', font_size=9, color=colors['text_gray'], align=PP_ALIGN.CENTER)
    elif layout == 'two_col':
        # === 双栏布局 ===
        lines = key_points.split('\n')
        mid = len(lines) // 2
        left_text = '\n'.join(lines[:mid])
        right_text = '\n'.join(lines[mid:])
        _add_bg_rect(slide, colors['white'], Inches(0.5), Inches(1.1), Inches(5.8), Inches(5.8), transparency=15)
        _add_bg_rect(slide, colors['white'], Inches(6.7), Inches(1.1), Inches(5.8), Inches(5.8), transparency=15)
        _add_text(slide, Inches(0.8), Inches(1.3), Inches(5.2), Inches(5.3),
                  left_text, font_size=12, color=colors['text_gray'], line_spacing=1.7)
        _add_text(slide, Inches(7.0), Inches(1.3), Inches(5.2), Inches(5.3),
                  right_text, font_size=12, color=colors['text_gray'], line_spacing=1.7)
        # 如果有图片，放在右下角
        if image_path:
            _add_image_to_slide(slide, image_path, Inches(8.5), Inches(4.5), Inches(3.5), Inches(2.5))
    else:
        # === 全文字布局 ===
        _add_bg_rect(slide, colors['white'], Inches(0.5), Inches(1.1), Inches(12.0), Inches(5.8), transparency=15)
        _add_text(slide, Inches(0.8), Inches(1.3), Inches(11.3), Inches(5.3),
                  key_points, font_size=13, color=colors['text_gray'], line_spacing=1.7)
        # 如果有图片，放在右下角小图
        if image_path:
            _add_image_to_slide(slide, image_path, Inches(9.5), Inches(4.0), Inches(3.2), Inches(3.2))

    # 页脚
    _add_text(slide, Inches(0.6), Inches(7.05), Inches(12.0), Inches(0.3),
              '数字营销方案', font_size=9, color=RGBColor(0xBD, 0xBD, 0xBD), align=PP_ALIGN.RIGHT)


def _make_phase_slide(prs, phase_name, phase_content, colors, image_path=None,
                      section_num='', bg_image_path=None):
    """阶段详情页 - 参考金钩PPT的策略阶段页面布局
    
    金钩PPT的策略阶段页面特征：
    - 标题+阶段名
    - 核心活动/策略要点
    - 右侧配图
    """
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    _add_slide_bg(slide, prs, colors, bg_image_path)
    _add_common_deco(slide, prs, colors)

    # 阶段标签（主题色圆角矩形模拟）
    label_shape = _add_bg_rect(slide, colors['primary'], Inches(0.5), Inches(0.2), Inches(2.5), Inches(0.5))
    _add_text(slide, Inches(0.6), Inches(0.22), Inches(2.3), Inches(0.45),
              phase_name, font_size=14, bold=True, color=colors['white'], align=PP_ALIGN.CENTER)

    # 编号
    if section_num:
        _add_text(slide, Inches(3.2), Inches(0.22), Inches(1.5), Inches(0.3),
                  section_num, font_size=11, bold=True, color=colors['accent'])

    # 提取要点
    key_points = _extract_key_points(phase_content, max_points=8, max_chars=600)

    # 左侧内容区
    _add_bg_rect(slide, colors['white'], Inches(0.5), Inches(0.9), Inches(7.8), Inches(6.0), transparency=15)
    _add_text(slide, Inches(0.8), Inches(1.1), Inches(7.2), Inches(5.6),
              key_points, font_size=12, color=colors['text_gray'], line_spacing=1.6)

    # 右侧配图
    if image_path:
        _add_image_to_slide(slide, image_path, Inches(8.8), Inches(0.9), Inches(4.0), Inches(4.0))
        _add_text(slide, Inches(8.8), Inches(5.0), Inches(4.0), Inches(0.3),
                  f'图：{phase_name}', font_size=9, color=colors['text_gray'], align=PP_ALIGN.CENTER)
    else:
        # 装饰图占位（主题色圆形）
        _add_deco_circle(slide, colors['deco'], Inches(9.5), Inches(1.5), Inches(3.0), transparency=50)

    # 页脚
    _add_text(slide, Inches(0.6), Inches(7.05), Inches(12.0), Inches(0.3),
              '数字营销方案', font_size=9, color=RGBColor(0xBD, 0xBD, 0xBD), align=PP_ALIGN.RIGHT)


def _make_kpi_slide(prs, phase_name, kpi_content, colors, image_path=None,
                    section_num='', bg_image_path=None):
    """KPI指标卡片页 - 参考金钩PPT的预期成果页面
    
    金钩PPT的预期成果页特征：
    - 多个KPI卡片排列
    - 数据+目标值
    - 底部进程标签
    """
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    _add_slide_bg(slide, prs, colors, bg_image_path)
    _add_common_deco(slide, prs, colors)

    # 标题
    title_text = f'{phase_name}·预期成果' if phase_name else '预期成果'
    _add_text(slide, Inches(0.6), Inches(0.3), Inches(8), Inches(0.5),
              title_text, font_size=20, bold=True, color=colors['text_dark'])
    _add_bg_rect(slide, colors['accent'], Inches(0.6), Inches(0.8), Inches(2.0), Inches(0.04))

    # 提取KPI数据（从文本中提取带数字的行）
    lines = kpi_content.split('\n')
    kpi_cards = []
    for line in lines:
        line = line.strip()
        if not line:
            continue
        # 查找包含数字的行作为KPI卡片
        if any(c.isdigit() for c in line) and len(line) < 100:
            kpi_cards.append(line)
        if len(kpi_cards) >= 6:
            break

    if not kpi_cards:
        # 兜底：取前6个非空行
        for line in lines:
            line = line.strip()
            if line and len(line) < 100:
                kpi_cards.append(line)
            if len(kpi_cards) >= 6:
                break

    # KPI卡片布局（2行3列）
    for idx, card_text in enumerate(kpi_cards[:6]):
        col = idx % 3
        row = idx // 3
        x = Inches(0.6 + col * 4.1)
        y = Inches(1.2 + row * 2.8)
        # 卡片背景
        _add_bg_rect(slide, colors['white'], x, y, Inches(3.8), Inches(2.4), transparency=10)
        # 卡片左侧色条
        _add_bg_rect(slide, colors['accent'], x, y, Inches(0.06), Inches(2.4))
        # 卡片内容
        _add_text(slide, x + Inches(0.2), y + Inches(0.2), Inches(3.4), Inches(2.0),
                  card_text, font_size=11, color=colors['text_gray'], line_spacing=1.5)

    # 右下角配图
    if image_path and len(kpi_cards) < 6:
        _add_image_to_slide(slide, image_path, Inches(9.5), Inches(5.0), Inches(3.2), Inches(2.0))

    # 页脚
    _add_text(slide, Inches(0.6), Inches(7.05), Inches(12.0), Inches(0.3),
              '数字营销方案', font_size=9, color=RGBColor(0xBD, 0xBD, 0xBD), align=PP_ALIGN.RIGHT)


def _make_ending(prs, colors, project_name, theme_title, bg_image_path=None, section_img_path=None):
    """结尾页 - 参考金钩PPT：多图叠加+品牌口号"""
    slide = prs.slides.add_slide(prs.slide_layouts[6])

    # 全幅背景
    if bg_image_path:
        _add_image_to_slide(slide, bg_image_path, 0, 0, prs.slide_width, prs.slide_height)
        _add_bg_rect(slide, colors['gradient_start'], 0, 0, prs.slide_width, prs.slide_height, transparency=50)
    else:
        _add_bg_rect(slide, colors['gradient_start'], 0, 0, prs.slide_width, prs.slide_height)

    # 右侧产品图
    if section_img_path:
        _add_image_to_slide(slide, section_img_path, Inches(8.0), Inches(1.0), Inches(4.8), Inches(4.8))

    # 装饰圆
    _add_deco_circle(slide, colors['deco'], Inches(10.0), Inches(-0.8), Inches(3.5), transparency=50)
    _add_deco_circle(slide, colors['deco'], Inches(-1.5), Inches(4.5), Inches(3.0), transparency=50)

    # 感谢文字
    _add_text(slide, Inches(1.2), Inches(2.0), Inches(7.5), Inches(1.2),
              '感谢观看', font_size=48, bold=True, color=colors['white'], align=PP_ALIGN.LEFT)

    # 项目名
    _add_text(slide, Inches(1.2), Inches(3.5), Inches(7.5), Inches(0.6),
              project_name, font_size=22, color=RGBColor(0xDD, 0xDD, 0xFF), align=PP_ALIGN.LEFT)

    # 分隔线
    _add_bg_rect(slide, colors['accent'], Inches(1.2), Inches(4.3), Inches(4), Inches(0.03))

    # 营销主线
    if theme_title:
        _add_text(slide, Inches(1.2), Inches(4.6), Inches(7.5), Inches(0.4),
                  theme_title, font_size=16, color=RGBColor(0xBB, 0xBB, 0xFF), align=PP_ALIGN.LEFT)

    # 赛事信息
    _add_text(slide, Inches(1.2), Inches(5.3), Inches(7.5), Inches(0.4),
              '全国高校商业精英挑战赛 · 数字营销赛道', font_size=13,
              color=RGBColor(0x99, 0x99, 0xCC), align=PP_ALIGN.LEFT)


# ═══════════════════════════════════════════════════════
# 主生成函数
# ═══════════════════════════════════════════════════════

def generate_pptx(plan_data, template_id='professional'):
    """根据方案数据生成主题化PPTX，返回临时文件路径
    
    参考金钩湛韵队国赛获奖PPT设计风格：
    - 39页完整结构
    - 主题背景图贯穿全篇
    - 中文数字章节封面
    - 每页图文对应，精炼展示
    """
    colors = TEMPLATE_COLORS.get(template_id, TEMPLATE_COLORS['professional'])

    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    outline = plan_data.get('outline', [])
    content = plan_data.get('content', {})
    images_data = plan_data.get('images', {})
    project_name = plan_data.get('projectName', '数字营销方案')
    theme_title = plan_data.get('themeTitle', '')

    # 预处理：将data URL图片保存为临时文件
    image_files = {}
    for section_id, data_url in images_data.items():
        if data_url:
            img_path = _save_data_url_to_temp(data_url)
            if img_path:
                image_files[section_id] = img_path

    # 背景图（全PPT共用）
    bg_image_path = image_files.get('_background')

    # ══════════════════════════════════════════════
    # 封面页
    # ══════════════════════════════════════════════
    _make_cover(prs, colors, project_name, theme_title,
                bg_image_path=bg_image_path,
                section_img_path=image_files.get('cover'))

    # ══════════════════════════════════════════════
    # 目录页
    # ══════════════════════════════════════════════
    _make_toc(prs, colors, outline, theme_title, bg_image_path=bg_image_path)

    # ══════════════════════════════════════════════
    # 各章节内容
    # ══════════════════════════════════════════════
    section_num = 0
    for section in outline:
        if section['id'] in ('cover', 'toc'):
            continue
        section_num += 1

        # 章节封面
        _make_section_divider(
            prs, colors, section, section_num, theme_title,
            bg_image_path=bg_image_path,
            section_img_path=image_files.get(section['id'])
        )

        # --- 判断是否为策略章节，需要展开三阶段 ---
        is_strategy = section['id'] in ('strategy', 'digital_strategy', 'strategy_principles')
        # 检测章节标题包含"策略"关键词
        if not is_strategy and '策略' in section.get('title', ''):
            is_strategy = True

        if is_strategy and len(section.get('children', [])) >= 3:
            # === 策略章节：展开三阶段（参考金钩PPT的13页策略章） ===
            for child_idx, child in enumerate(section['children']):
                child_content = content.get(child['id'], '')
                if not child_content or len(child_content.strip()) < 20:
                    continue

                child_img = image_files.get(child['id'])

                # 检测是否为"三阶段"子章节
                is_phase = any(kw in child.get('title', '') for kw in ['三阶段', '阶段', '蓄水', '引爆', '深耕', '总览'])
                # 检测是否为"预期成果/KPI"类内容
                is_kpi = any(kw in child.get('title', '') for kw in ['成果', '目标', '指标', 'KPI', '评估'])

                if is_phase:
                    # 三阶段总览页
                    _make_phase_slide(
                        prs, child['title'], child_content, colors,
                        image_path=child_img,
                        section_num=f'{section_num}.{child_idx + 1}',
                        bg_image_path=bg_image_path
                    )
                elif is_kpi:
                    # KPI指标卡片页
                    _make_kpi_slide(
                        prs, child['title'], child_content, colors,
                        image_path=child_img,
                        section_num=f'{section_num}.{child_idx + 1}',
                        bg_image_path=bg_image_path
                    )
                else:
                    # 普通内容页
                    _make_content_slide(
                        prs, child['title'], child_content, colors,
                        image_path=child_img,
                        section_num=str(section_num),
                        child_num=str(child_idx + 1),
                        bg_image_path=bg_image_path,
                        layout='left_text' if child_img else 'full_text'
                    )

            # 章节整体内容（如有）
            section_content = content.get(section['id'], '')
            if section_content and len(section_content.strip()) > 20:
                _make_content_slide(
                    prs, section['title'], section_content, colors,
                    image_path=image_files.get(section['id']),
                    section_num=str(section_num),
                    bg_image_path=bg_image_path,
                    layout='two_col'
                )
        else:
            # === 普通章节：每个子章节一页 ===

            # 章节整体内容（如有）
            section_content = content.get(section['id'], '')
            if section_content and len(section_content.strip()) > 20:
                _make_content_slide(
                    prs, section['title'], section_content, colors,
                    image_path=image_files.get(section['id']),
                    section_num=str(section_num),
                    bg_image_path=bg_image_path,
                    layout='two_col'
                )

            # 子章节内容页
            for child_idx, child in enumerate(section.get('children', [])):
                child_content = content.get(child['id'], '')
                if child_content and len(child_content.strip()) > 20:
                    child_img = image_files.get(child['id'])
                    # 根据是否有图选择布局
                    layout = 'left_text' if child_img else 'full_text'
                    # 长内容用双栏
                    if len(child_content) > 800:
                        layout = 'two_col'

                    _make_content_slide(
                        prs, child['title'], child_content, colors,
                        image_path=child_img,
                        section_num=str(section_num),
                        child_num=str(child_idx + 1),
                        bg_image_path=bg_image_path,
                        layout=layout
                    )

    # ══════════════════════════════════════════════
    # 结尾页
    # ══════════════════════════════════════════════
    _make_ending(prs, colors, project_name, theme_title,
                 bg_image_path=bg_image_path,
                 section_img_path=image_files.get('conclusion'))

    # 保存
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix='.pptx')
    prs.save(tmp.name)
    tmp.close()

    # 清理图片临时文件
    _cleanup_images()

    return tmp.name
