"""
FastAPI 后端服务 - 提供PPT生成API + 图片生成代理
支持两种PPT生成方式：
1. 默认：python-pptx直接生成（当前方案）
2. 可选：ppt-master template_fill（需预先准备模板）
"""

import os
import io
import json
import tempfile
import asyncio
import base64
from urllib.parse import quote
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Dict, List, Optional
import httpx

from ppt_generator import generate_pptx

app = FastAPI(title="智营方案 PPT生成服务")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# grsai 图片生成配置
GRSAI_API_KEY = "sk-7a3ef6f9d12e41b1b3a2d00ecf739959"
GRSAI_API_URL = "https://grsai.dakka.com.cn/v1/draw/completions"
GRSAI_RESULT_URL = "https://grsai.dakka.com.cn/v1/draw/result"

# aspectRatio映射
ASPECT_RATIO_MAP = {
    'landscape_4_3': '1344x1024',
    'landscape_16_9': '1536x896',
    'square_hd': '1024x1024',
    'portrait_4_3': '1024x1344',
    'portrait_16_9': '896x1536',
}


class PlanData(BaseModel):
    projectName: str = "数字营销方案"
    themeTitle: str = ""
    keyword: str = ""
    outline: List[dict] = []
    content: Dict[str, str] = {}
    images: Dict[str, str] = {}
    templateId: str = "professional"


@app.post("/api/generate-ppt")
async def generate_ppt(data: PlanData):
    """生成PPT并返回文件"""
    tmp_path = None
    try:
        plan_data = {
            'projectName': data.projectName,
            'themeTitle': data.themeTitle,
            'keyword': data.keyword,
            'outline': data.outline,
            'content': data.content,
            'images': data.images,
            'templateId': data.templateId,
        }

        tmp_path = generate_pptx(plan_data, data.templateId)

        with open(tmp_path, 'rb') as f:
            file_data = f.read()

        os.unlink(tmp_path)
        tmp_path = None

        ascii_name = "marketing_plan.pptx"
        cn_name = quote(f"{data.projectName}_数字营销方案.pptx")

        return StreamingResponse(
            io.BytesIO(file_data),
            media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation",
            headers={
                "Content-Disposition": f"attachment; filename=\"{ascii_name}\"; filename*=UTF-8''{cn_name}",
            },
        )
    except Exception as e:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except Exception:
                pass
        return {"error": str(e)}


@app.get("/api/generate-image")
async def generate_image(prompt: str, image_size: str = 'landscape_4_3'):
    """图片生成代理 - 调用grsai gpt-image-2 API"""
    aspect_ratio = ASPECT_RATIO_MAP.get(image_size, '1344x1024')

    headers = {
        'Content-Type': 'application/json',
        'Authorization': f'Bearer {GRSAI_API_KEY}',
    }
    payload = {
        "model": "gpt-image-2",
        "prompt": prompt,
        "aspectRatio": aspect_ratio,
        "quality": "medium",
    }

    try:
        # 使用webHook=-1获取任务ID，然后轮询结果
        payload_with_hook = {**payload, "webHook": "-1"}

        async with httpx.AsyncClient(timeout=30.0) as client:
            # 提交任务
            resp = await client.post(GRSAI_API_URL, json=payload_with_hook, headers=headers)
            resp_data = resp.json()

            if resp.status_code != 200:
                return {"error": f"API error {resp.status_code}: {resp.text}"}

            # 检查是否直接返回了结果
            if resp_data.get('status') == 'succeeded' and resp_data.get('results'):
                image_url = resp_data['results'][0].get('url')
            elif resp_data.get('data', {}).get('id'):
                task_id = resp_data['data']['id']
                image_url = await _poll_result(client, headers, task_id)
            elif resp_data.get('id'):
                task_id = resp_data['id']
                image_url = await _poll_result(client, headers, task_id)
            else:
                return {"error": f"Unexpected response: {json.dumps(resp_data, ensure_ascii=False)}"}

        if not image_url:
            return {"error": "Image generation timeout or failed"}

        # 下载图片
        async with httpx.AsyncClient(timeout=60.0) as client:
            img_resp = await client.get(image_url)
            img_data = img_resp.content
            content_type = img_resp.headers.get('content-type', 'image/png')

        return StreamingResponse(
            io.BytesIO(img_data),
            media_type=content_type,
        )
    except httpx.TimeoutException:
        return {"error": "Image generation timeout (180s)"}
    except Exception as e:
        return {"error": str(e)}


async def _poll_result(client, headers, task_id, max_attempts=60, interval=3):
    """轮询获取图片生成结果"""
    for _ in range(max_attempts):
        await asyncio.sleep(interval)
        try:
            resp = await client.post(
                GRSAI_RESULT_URL,
                json={"id": task_id},
                headers=headers,
            )
            data = resp.json()

            result = data.get('data', data)
            status = result.get('status', '')

            if status == 'succeeded' and result.get('results'):
                return result['results'][0].get('url')
            elif status == 'failed':
                error_msg = result.get('error') or result.get('failure_reason') or 'unknown'
                print(f"Image generation failed: {error_msg}")
                return None
        except Exception as e:
            print(f"Poll error: {e}")
            continue

    return None


@app.get("/api/health")
async def health():
    return {"status": "ok"}


# DeepSeek API配置
DEEPSEEK_API_KEY = "sk-679e767cdf13471c83c95a3abfcd475e"
DEEPSEEK_API_URL = "https://api.deepseek.com/v1/chat/completions"


class RegenerateRequest(BaseModel):
    section_id: str
    section_title: str
    current_content: str
    user_idea: str
    keyword: str = ""
    theme_title: str = ""


@app.post("/api/regenerate-section")
async def regenerate_section(req: RegenerateRequest):
    """调用DeepSeek API根据用户想法重新生成章节内容"""
    try:
        prompt = f"""你是一位数字营销方案撰写专家。请根据以下信息重新生成该章节的内容。

主题关键词：{req.keyword}
营销主线：{req.theme_title}
章节标题：{req.section_title}
当前内容：
{req.current_content}

用户的修改想法：{req.user_idea}

要求：
1. 保持与整体方案的一致性，紧扣"{req.theme_title}"营销主线
2. 语言风格要求"去AI味"：用"并且/与/以及"代替"和"，用"其一"代替"首先"，用"由此"代替"因此"
3. 不要使用Markdown格式（不要**、##、|等符号），直接输出纯文字
4. 不要使用表格竖线|和长破折号——，用逗号代替
5. 内容要有深度、有洞察、有数据支撑
6. 模拟大学生参赛视角，专业但不套路"""

        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                DEEPSEEK_API_URL,
                headers={
                    "Authorization": f"Bearer {DEEPSEEK_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": "deepseek-chat",
                    "messages": [
                        {"role": "system", "content": "你是数字营销方案撰写专家，擅长撰写国赛级数字营销方案。"},
                        {"role": "user", "content": prompt}
                    ],
                    "temperature": 0.7,
                    "max_tokens": 2000,
                }
            )

            if response.status_code != 200:
                return {"error": f"DeepSeek API error: {response.status_code}"}

            data = response.json()
            new_content = data["choices"][0]["message"]["content"]
            return {"content": new_content}

    except Exception as e:
        return {"error": str(e)}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
