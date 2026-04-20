import re
from typing import Callable
from pydantic import BaseModel
from urllib.parse import urlparse

import requests
from bs4 import BeautifulSoup
from fastapi import HTTPException

from sqlmodel.ext.asyncio.session import AsyncSession
from models import (
    QuizMakerRequest,
    QuizMakerResponse,
    QuizQuestion,
    SeoAuditRequest,
    SeoAuditResponse,
    SeoCompareRequest,
    SeoCompareResponse,
)
import json
import uuid
from task_manager import handle_background_task
from plugins.llm import get_llm
import plugins.content_workers as workers

class TaskAcceptedResponse(BaseModel):
    task_id: str


def normalize_url(value: str) -> str:
    parsed = urlparse(value)
    if parsed.scheme and parsed.netloc:
        return value
    return f"https://{value}"


def register_content_plugins(tool_plugin: Callable):
    @tool_plugin(
        name="quiz-maker",
        path="/tools/quiz-maker",
        response_model=QuizMakerResponse,
        is_free=True,
    )
    async def quiz_maker_plugin(request: QuizMakerRequest, session: AsyncSession = None):
        question_count = max(1, min(request.question_count, 10))
        
        system_prompt = (
            "You are an expert educational quiz generator. "
            "IMPORTANT: Output ONLY a single, valid JSON object payload and absolutely NO markdown formatting, NO backticks, and NO extra text. "
            "The JSON must have a single root key 'questions' containing a list of objects. "
            "Each object must have three string keys: 'question' (the question text), 'options' (an array of exactly 4 strings), and 'answer' (one exact string from the options array)."
        )
        user_prompt = f"Topic text:\n{request.topic_text[:2000]}\n\nGenerate exactly {question_count} distinct multiple-choice questions in JSON based on the topic text."
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
        
        try:
            pipe = get_llm()
            # Generate the raw structured response
            generation = pipe(messages, max_new_tokens=1024, temperature=0.3, return_full_text=False)
            output_text = generation[0]['generated_text']
        except Exception as e:
            print("Model Inference Error:", e)
            raise HTTPException(status_code=500, detail="Failed to initialize or run the local AI model.")
        
        clean_text = output_text.strip()
        if clean_text.startswith("```json"): clean_text = clean_text[7:]
        if clean_text.startswith("```"): clean_text = clean_text[3:]
        if clean_text.endswith("```"): clean_text = clean_text[:-3]
        clean_text = clean_text.strip()
        
        try:
            parsed_json = json.loads(clean_text)
            return QuizMakerResponse(**parsed_json)
        except Exception as e:
            print(f"JSON Parsing Error: {e}\nRaw Output: {output_text}")
            raise HTTPException(status_code=500, detail="The AI failed to format the structured quiz correctly.")

    @tool_plugin(
        name="seo-auditor",
        path="/tools/seo-auditor",
        is_free=True,
    )
    async def seo_auditor_plugin(url: str, session: AsyncSession = None):
        task_id = str(uuid.uuid4())
        
        import asyncio
        asyncio.create_task(handle_background_task(
            task_id, workers.seo_audit_worker, url
        ))
        
        return TaskAcceptedResponse(task_id=task_id)

    @tool_plugin(
        name="seo-compare",
        path="/tools/seo/compare",
        is_free=True,
    )
    async def seo_compare_plugin(url1: str, url2: str, session: AsyncSession = None):
        task_id = str(uuid.uuid4())
        
        import asyncio
        asyncio.create_task(handle_background_task(
            task_id, workers.seo_compare_worker, url1, url2
        ))
        
        return TaskAcceptedResponse(task_id=task_id)

