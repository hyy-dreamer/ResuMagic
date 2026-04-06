import os
from openai import AsyncOpenAI
import logging

logger = logging.getLogger(__name__)

async def generate_master_resume(text_content: str, config: dict) -> str:
    """
    Calls the LLM to process raw PDF/Word text into a structured Master Markdown.
    """
    # handle Base url parsing properly
    base_url = config.get("base_url")
    if not base_url or base_url.strip() == "":
        base_url = None
        
    client = AsyncOpenAI(
        api_key=config.get("api_key", "dummy"),
        base_url=base_url
    )
    
    system_prompt = """你是一个专业的数据清洗专家。
请将以下由程序从 PDF/Word 中暴力提取出的乱码文本，重新梳理为结构清晰的 Markdown 简历。
规则：
1. 不要遗漏任何工作经历、项目细节和数据。
2. 忽略原有排版错误。
3. 必须输出纯 Markdown 格式。
结构参考：
---
name: 你的名字
phone: 电话
email: 邮箱
---
## 教育经历
## 核心技能
## 工作经历
(必须包含公司、时间、职位及具体事项列表)"""

    try:
        response = await client.chat.completions.create(
            model=config.get("model_name", "gpt-4o-mini"),
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"以下是原始简历文本:\n{text_content}"}
            ],
            temperature=0.3
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Error generating master resume: {e}")
        raise e

async def stream_tailored_resume(master_md: str, jd_text: str, config: dict):
    """
    Streams the tailored resume back to the client.
    """
    base_url = config.get("base_url")
    if not base_url or base_url.strip() == "":
        base_url = None
        
    client = AsyncOpenAI(
        api_key=config.get("api_key", "dummy"),
        base_url=base_url
    )
    
    custom_prompt = config.get("user_custom_prompt", "")
    user_skills = config.get("user_skills", "")
    
    system_prompt = f"""你是一个顶尖外企 HR。
任务：根据给定的【目标岗位 JD】和候选人的【主干简历 Markdown】，重写并输出一份高度匹配的专属简历。
要求：
1. 提取 JD 核心关键词并自然融入重写的经历中。
2. 从主干简历中筛选相关经历，不得编造虚假数据或不存在的内容。
3. **经历撰写的细节点 (Bullet Points) 有着极其严格的标准**：
   - 每个重点项 (bullet point) 必须以【动词的过去式】开头。
   - 每个重点项必须是【一句话】(A single sentence)，不能出现多个句号断句组合。
   - 每个重点项的英文单词数量必须严格控制在【30 到 35 个 words】左右（如果是中文，请对应精简在50-70个汉字）。
4. **简历排版全局结构必须遵循以下固定的章节顺序**：
   - 首先是：【教育经历】 (Education)
   - 然后是：【Skills摘要】 (Skills)
   - 接着是：【工作经历】 (Work Experience)
   - 最后是：【项目经历】 (Project Experience，如果有篇幅的话)
   - 整体篇幅请努力控制在「一页 A4 纸」以内，挑最亮眼的写，严格删繁就简。
5. 严格输出纯粹的 Markdown 语法正文，绝对禁止任何寒暄或开头结尾的总结废话。

求职者主动注入的用于调整全局简历基调/方向的 核心Prompt预设：{user_skills}
求职者的其他全局附加指令：{custom_prompt}"""

    try:
        stream = await client.chat.completions.create(
            model=config.get("model_name", "gpt-4o-mini"),
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"目标岗位 JD:\n{jd_text}\n\n候选人主干简历:\n{master_md}"}
            ],
            temperature=0.7,
            stream=True
        )
        
        async for chunk in stream:
            if chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content
    except Exception as e:
        logger.error(f"Error streaming tailored resume: {e}")
        yield f"Error: {str(e)}"
