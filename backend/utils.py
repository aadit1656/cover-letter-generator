import requests
from config import OPENROUTER_URL, HEADERS


def extract_matching_skills(user_skills, job_description):
    """Extract skills from the user's list that appear in the job description."""
    jd_lower = job_description.lower()
    matched = [
        skill.strip() for skill in user_skills.split(",")
        if skill.strip().lower() in jd_lower
    ]
    return ", ".join(matched) if matched else user_skills


def build_prompt(data):
    """Build a detailed prompt for the LLM based on user input."""
    matched_skills = extract_matching_skills(data["skills"], data["job_description"])

    prompt = f"""You are an expert career assistant specializing in crafting personalized, compelling application materials.

Generate TWO distinct variations of:
1. A Personalized Cover Letter
2. A Professional Job Application Email

User Details:
- Full Name: {data['name']}
- Target Role: {data['job_role']}
- Target Company: {data['company']}
- Years of Experience: {data['experience']}
- Key Skills: {matched_skills}

Job Description:
{data['job_description']}

Desired Tone: {data['tone']}

Instructions:
- Avoid generic, overused phrases like "I am writing to express my interest"
- Make it sound authentically human and engaging
- Directly reference specific requirements from the job description
- Weave the matching skills naturally into the narrative
- Keep it concise yet impactful (cover letter: 250-350 words, email: 150-200 words)
- Use a {data['tone']} tone throughout
- Include a compelling opening hook
- End with a clear, confident call to action

Output Format:

--- VARIATION 1 ---

📄 COVER LETTER:

[Cover letter content here]

📧 EMAIL:

Subject: [Email subject line]

[Email body here]

--- VARIATION 2 ---

📄 COVER LETTER:

[Cover letter content here]

📧 EMAIL:

Subject: [Email subject line]

[Email body here]
"""
    return prompt


def generate_content(prompt):
    """Call the OpenRouter API to generate content."""
    try:
        response = requests.post(
            OPENROUTER_URL,
            headers=HEADERS,
            json={
                "model": "openai/gpt-4o-mini",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.8,
                "max_tokens": 2500,
            },
            timeout=60
        )

        if response.status_code != 200:
            error_detail = response.text
            return {"error": f"API returned status {response.status_code}: {error_detail}"}

        result = response.json()

        if "choices" not in result or len(result["choices"]) == 0:
            return {"error": "No response generated. Please try again."}

        return result["choices"][0]["message"]["content"]

    except requests.exceptions.Timeout:
        return {"error": "Request timed out. The AI service is taking too long. Please try again."}
    except requests.exceptions.ConnectionError:
        return {"error": "Could not connect to the AI service. Please check your internet connection."}
    except Exception as e:
        return {"error": f"An unexpected error occurred: {str(e)}"}
