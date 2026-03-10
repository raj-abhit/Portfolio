from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    GROQ_API_KEY: str = ""
    MONGO_URI: str = ""
    GITHUB_USER: str = "raj-abhit"
    PORT: int = 3030

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
