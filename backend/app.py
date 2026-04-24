from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from utils import build_prompt, generate_content
import os

app = Flask(
    __name__,
    template_folder=os.path.join(os.path.dirname(__file__), '..', 'frontend', 'templates'),
    static_folder=os.path.join(os.path.dirname(__file__), '..', 'frontend', 'static')
)
CORS(app)


@app.route("/", methods=["GET"])
def home():
    """Serve the main application page."""
    return render_template("index.html")


@app.route("/generate", methods=["POST"])
def generate():
    try:
        data = request.json

        required_fields = [
            "name", "job_role", "company",
            "skills", "experience",
            "job_description", "tone"
        ]

        for field in required_fields:
            if field not in data or not data[field].strip():
                field_label = field.replace("_", " ").title()
                return jsonify({"error": f"{field_label} is required."}), 400

        prompt = build_prompt(data)
        output = generate_content(prompt)

        if isinstance(output, dict) and "error" in output:
            return jsonify(output), 500

        return jsonify({"result": output})

    except Exception as e:
        return jsonify({"error": f"An unexpected error occurred: {str(e)}"}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5001)