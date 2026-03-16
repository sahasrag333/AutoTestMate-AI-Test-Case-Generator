from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    gemini_api_key: str = ""
    groq_api_key: str = ""
    cohere_api_key: str = ""
    openai_api_key: str = ""
    cors_origin: str = "http://localhost:5173"
    frontend_url: str = ""
    port: int = 5000
    mock_ai_enabled: bool = False

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()
