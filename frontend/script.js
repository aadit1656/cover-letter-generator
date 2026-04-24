const form = document.getElementById("form");
const loading = document.getElementById("loading");
const output = document.getElementById("output");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    loading.style.display = "block";
    output.innerHTML = "";

    const data = {
        name: document.getElementById("name").value,
        job_role: document.getElementById("job_role").value,
        company: document.getElementById("company").value,
        skills: document.getElementById("skills").value,
        experience: document.getElementById("experience").value,
        job_description: document.getElementById("job_description").value,
        tone: document.getElementById("tone").value
    };

    try {
        const res = await fetch("http://127.0.0.1:5000/generate", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(data)
        });

        const result = await res.json();

        loading.style.display = "none";

        if (result.error) {
            output.innerHTML = "Error: " + result.error;
        } else {
            output.innerHTML = result.result + `<br><br>
            <button onclick="copyText()">Copy</button>`;
        }

    } catch (err) {
        loading.style.display = "none";
        output.innerHTML = "Error connecting to server";
    }
});

function copyText() {
    navigator.clipboard.writeText(output.innerText);
    alert("Copied!");
}