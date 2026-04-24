// =============================================
// CoverCraft AI — Frontend Logic
// =============================================

(function () {
    "use strict";

    // --- DOM Elements ---
    const form = document.getElementById("generator-form");
    const btnGenerate = document.getElementById("btn-generate");
    const btnText = btnGenerate.querySelector(".btn-text");
    const btnLoading = btnGenerate.querySelector(".btn-loading");

    const outputEmpty = document.getElementById("output-empty");
    const outputError = document.getElementById("output-error");
    const outputContent = document.getElementById("output-content");
    const outputText = document.getElementById("output-text");
    const errorMessage = document.getElementById("error-message");

    const btnCopy = document.getElementById("btn-copy");
    const btnDownload = document.getElementById("btn-download");
    const btnRegenerate = document.getElementById("btn-regenerate");
    const btnRetry = document.getElementById("btn-retry");

    const toast = document.getElementById("toast");
    const toastMessage = document.getElementById("toast-message");

    // --- Field Mapping ---
    const fields = [
        { id: "input-name", key: "name", label: "Full Name" },
        { id: "input-job-role", key: "job_role", label: "Job Role" },
        { id: "input-company", key: "company", label: "Company Name" },
        { id: "input-skills", key: "skills", label: "Skills" },
        { id: "input-experience", key: "experience", label: "Experience" },
        { id: "input-jd", key: "job_description", label: "Job Description" },
        { id: "input-tone", key: "tone", label: "Tone" },
    ];

    // --- State ---
    let lastFormData = null;

    // --- Validation ---
    function validateForm() {
        let isValid = true;

        fields.forEach((field) => {
            const input = document.getElementById(field.id);
            const errorEl = document.getElementById(
                `error-${field.id.replace("input-", "")}`
            );
            const value = input.value.trim();

            if (!value) {
                isValid = false;
                input.classList.add("input-error");
                if (errorEl) {
                    errorEl.textContent = `${field.label} is required`;
                    errorEl.classList.add("visible");
                }
            } else {
                input.classList.remove("input-error");
                if (errorEl) {
                    errorEl.classList.remove("visible");
                }
            }
        });

        return isValid;
    }

    // Clear errors on input
    fields.forEach((field) => {
        const input = document.getElementById(field.id);
        if (input) {
            input.addEventListener("input", () => {
                input.classList.remove("input-error");
                const errorEl = document.getElementById(
                    `error-${field.id.replace("input-", "")}`
                );
                if (errorEl) {
                    errorEl.classList.remove("visible");
                }
            });
        }
    });

    // --- Collect Form Data ---
    function collectFormData() {
        const data = {};
        fields.forEach((field) => {
            data[field.key] = document.getElementById(field.id).value.trim();
        });
        return data;
    }

    // --- UI State Helpers ---
    function setLoading(loading) {
        btnGenerate.disabled = loading;
        btnText.style.display = loading ? "none" : "flex";
        btnLoading.style.display = loading ? "flex" : "none";
    }

    function showEmpty() {
        outputEmpty.style.display = "block";
        outputError.style.display = "none";
        outputContent.style.display = "none";
    }

    function showError(message) {
        outputEmpty.style.display = "none";
        outputError.style.display = "block";
        outputContent.style.display = "none";
        errorMessage.textContent = message;
    }

    function showResult(text) {
        outputEmpty.style.display = "none";
        outputError.style.display = "none";
        outputContent.style.display = "block";
        outputText.textContent = text;

        // Scroll output into view on mobile
        if (window.innerWidth <= 1024) {
            outputContent.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }

    function showToast(message, duration = 2500) {
        toastMessage.textContent = message;
        toast.classList.add("visible");
        setTimeout(() => {
            toast.classList.remove("visible");
        }, duration);
    }

    // --- API Call ---
    async function generateContent(data) {
        setLoading(true);
        lastFormData = data;

        try {
            const response = await fetch("/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (!response.ok || result.error) {
                showError(result.error || "Something went wrong. Please try again.");
            } else {
                showResult(result.result);
            }
        } catch (err) {
            showError(
                "Unable to connect to the server. Please make sure the Flask server is running."
            );
        } finally {
            setLoading(false);
        }
    }

    // --- Event Listeners ---

    // Form submit
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validateForm()) return;
        const data = collectFormData();
        generateContent(data);
    });

    // Copy
    btnCopy.addEventListener("click", () => {
        const text = outputText.textContent;
        navigator.clipboard
            .writeText(text)
            .then(() => showToast("✅ Copied to clipboard!"))
            .catch(() => showToast("❌ Failed to copy"));
    });

    // Download
    btnDownload.addEventListener("click", () => {
        const text = outputText.textContent;
        const blob = new Blob([text], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "CoverCraft_Output.txt";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast("💾 Downloaded successfully!");
    });

    // Regenerate
    btnRegenerate.addEventListener("click", () => {
        if (lastFormData) {
            generateContent(lastFormData);
        }
    });

    // Retry on error
    btnRetry.addEventListener("click", () => {
        showEmpty();
    });
})();
