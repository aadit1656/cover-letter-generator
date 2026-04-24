import os

# Load API key from environment variable for security, fallback to hardcoded for development
OPENROUTER_API_KEY = os.environ.get(
    "OPENROUTER_API_KEY",
    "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"
)

OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

HEADERS = {
    "Authorization": f"Bearer {OPENROUTER_API_KEY}",
    "Content-Type": "application/json"
}