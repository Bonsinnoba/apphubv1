from transformers import pipeline

_llm_pipeline = None

def get_llm():
    global _llm_pipeline
    if _llm_pipeline is None:
        print("Loading local AI model (Qwen2.5-0.5B-Instruct)...")
        _llm_pipeline = pipeline(
            "text-generation", 
            model="Qwen/Qwen2.5-0.5B-Instruct", 
            device_map="auto",
            torch_dtype="auto"
        )
    return _llm_pipeline
