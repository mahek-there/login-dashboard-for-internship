import os
import yaml
import requests
import time
from typing import List, Dict, Any, Optional

class ModelProvider:
    def __init__(self, config: Dict[str, Any]):
        self.config = config
        self.id = config.get("id")
        self.name = config.get("name")
        self.type = config.get("type")
        self.base_url = config.get("base_url")
        self.api_key = os.environ.get(config.get("api_key_env", ""), "")

    def chat(self, model_id: str, prompt: str, system_prompt: str) -> Dict[str, Any]:
        raise NotImplementedError

class OllamaProvider(ModelProvider):
    def chat(self, model_id: str, prompt: str, system_prompt: str) -> Dict[str, Any]:
        start_time = time.time()
        url = f"{self.base_url}/api/chat"
        payload = {
            "model": model_id,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ],
            "stream": False
        }
        resp = requests.post(url, json=payload, timeout=60)
        resp.raise_for_status()
        data = resp.json()
        latency = time.time() - start_time
        return {
            "text": data["message"]["content"],
            "latency": round(latency, 2),
            "tokens": data.get("eval_count", 0),
            "model": model_id,
            "provider": self.name
        }

class OpenAIProvider(ModelProvider):
    def chat(self, model_id: str, prompt: str, system_prompt: str) -> Dict[str, Any]:
        start_time = time.time()
        # Find model specific base_url/key if exists
        m_config = next((m for m in self.config.get("models", []) if m["id"] == model_id), {})
        url = m_config.get("base_url", self.base_url)
        if "/chat/completions" not in url:
            url = f"{url.rstrip('/')}/chat/completions"
        
        api_key = os.environ.get(m_config.get("api_key_env", ""), self.api_key)
        
        headers = {"Authorization": f"Bearer {api_key}"}
        payload = {
            "model": model_id,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ],
            "temperature": 0.2
        }
        resp = requests.post(url, json=payload, headers=headers, timeout=60)
        resp.raise_for_status()
        data = resp.json()
        latency = time.time() - start_time
        return {
            "text": data["choices"][0]["message"]["content"],
            "latency": round(latency, 2),
            "tokens": data.get("usage", {}).get("total_tokens", 0),
            "model": model_id,
            "provider": self.name
        }

class AnthropicProvider(ModelProvider):
    def chat(self, model_id: str, prompt: str, system_prompt: str) -> Dict[str, Any]:
        start_time = time.time()
        url = f"{self.base_url}/messages"
        headers = {
            "x-api-key": self.api_key,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json"
        }
        payload = {
            "model": model_id,
            "system": system_prompt,
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": 1024
        }
        resp = requests.post(url, json=payload, headers=headers, timeout=60)
        resp.raise_for_status()
        data = resp.json()
        latency = time.time() - start_time
        return {
            "text": data["content"][0]["text"],
            "latency": round(latency, 2),
            "tokens": data.get("usage", {}).get("output_tokens", 0),
            "model": model_id,
            "provider": self.name
        }

class MockProvider(ModelProvider):
    def chat(self, model_id: str, prompt: str, system_prompt: str) -> Dict[str, Any]:
        time.sleep(0.5)
        learning_note = ""
        if "Past user feedback on similar documents:" in system_prompt:
            feedback_part = system_prompt.split("Past user feedback on similar documents:")[1].strip()
            learning_note = f"\n\n[Learning Context Active]\nAI Prompt Context updated with past user feedback: \"{feedback_part}\""
        return {
            "text": f"MOCK RESPONSE for {model_id}: This is a simulated SAP AI advisor response. All PII has been safely masked.{learning_note}",
            "latency": 0.5,
            "tokens": 42,
            "model": model_id,
            "provider": self.name
        }

class ModelRouter:
    def __init__(self, config_path: str):
        self.providers: Dict[str, ModelProvider] = {}
        self.models_map: Dict[str, str] = {} # model_id -> provider_id
        self._load_config(config_path)

    def _load_config(self, path: str):
        if not os.path.exists(path):
            return
        with open(path, 'r') as f:
            cfg = yaml.safe_load(f)
            for p_cfg in cfg.get("providers", []):
                p_type = p_cfg.get("type")
                provider = None
                if p_type == "ollama": provider = OllamaProvider(p_cfg)
                elif p_type == "openai": provider = OpenAIProvider(p_cfg)
                elif p_type == "anthropic": provider = AnthropicProvider(p_cfg)
                elif p_type == "mock": provider = MockProvider(p_cfg)
                
                if provider:
                    self.providers[p_cfg["id"]] = provider
                    for m in p_cfg.get("models", []):
                        self.models_map[m["id"]] = p_cfg["id"]

    def get_available_models(self) -> List[Dict[str, Any]]:
        models = []
        # Re-read config to get names
        config_path = os.path.join(os.path.dirname(__file__), "..", "config", "models.yaml")
        with open(config_path, 'r') as f:
            cfg = yaml.safe_load(f)
            for p in cfg.get("providers", []):
                for m in p.get("models", []):
                    models.append({
                        "id": m["id"],
                        "name": m["name"],
                        "provider": p["name"],
                        "type": p["type"]
                    })
        return models

    def chat(self, model_id: str, prompt: str, system_prompt: str = "") -> Dict[str, Any]:
        provider_id = self.models_map.get(model_id)
        if not provider_id or provider_id not in self.providers:
            # Fallback to mock if requested model not found? 
            # Or use first available mock
            mock_provider = next((p for p in self.providers.values() if p.type == "mock"), None)
            if mock_provider:
                return mock_provider.chat(model_id, prompt, system_prompt)
            raise ValueError(f"Model {model_id} not configured correctly.")
        
        return self.providers[provider_id].chat(model_id, prompt, system_prompt)
