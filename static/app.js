const pdfInput = document.getElementById("pdfFile");
const dropzone = document.getElementById("dropzone");
const dropzoneText = document.getElementById("dropzoneText");
const uploadBtn = document.getElementById("uploadBtn");
const uploadStatus = document.getElementById("uploadStatus");
const querySection = document.getElementById("querySection");
const questionInput = document.getElementById("question");
const askBtn = document.getElementById("askBtn");
const loading = document.getElementById("loading");
const answerDiv = document.getElementById("answer");
const sourcesDiv = document.getElementById("sources");

let selectedFile = null;

/* ---------- File selection ---------- */
pdfInput.addEventListener("change", () => {
  if (pdfInput.files.length > 0) {
    selectFile(pdfInput.files[0]);
  }
});

["dragenter", "dragover"].forEach((evt) => {
  dropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropzone.classList.add("dragover");
  });
});

["dragleave", "drop"].forEach((evt) => {
  dropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropzone.classList.remove("dragover");
  });
});

dropzone.addEventListener("drop", (e) => {
  const files = e.dataTransfer.files;
  if (files.length > 0 && files[0].name.toLowerCase().endsWith(".pdf")) {
    selectFile(files[0]);
  } else {
    setStatus("Please drop a valid PDF file.", "error");
  }
});

function selectFile(file) {
  if (!file.name.toLowerCase().endsWith(".pdf")) {
    setStatus("Only PDF files are supported.", "error");
    return;
  }
  selectedFile = file;
  dropzoneText.textContent = file.name;
  uploadBtn.disabled = false;
  setStatus("", "");
}

/* ---------- Upload ---------- */
uploadBtn.addEventListener("click", async () => {
  if (!selectedFile) return;

  uploadBtn.disabled = true;
  uploadBtn.textContent = "Uploading...";
  setStatus("Uploading and indexing your PDF...", "");

  const formData = new FormData();
  formData.append("file", selectedFile);

  try {
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || "Upload failed");
    }
    const data = await res.json();
    setStatus(
      `Indexed "${data.filename}" — ${data.num_chunks} chunks. Ask a question below.`,
      "success"
    );
    querySection.classList.remove("hidden");
    questionInput.focus();
  } catch (err) {
    setStatus("Error: " + err.message, "error");
  } finally {
    uploadBtn.disabled = false;
    uploadBtn.textContent = "Upload & Index";
  }
});

/* ---------- Ask ---------- */
askBtn.addEventListener("click", askQuestion);
questionInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") askQuestion();
});

async function askQuestion() {
  const question = questionInput.value.trim();
  if (!question) return;

  askBtn.disabled = true;
  loading.classList.remove("hidden");
  answerDiv.classList.add("hidden");
  sourcesDiv.innerHTML = "";

  try {
    const res = await fetch("/api/query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || "Query failed");
    }

    const data = await res.json();

    answerDiv.textContent = data.answer;
    answerDiv.classList.remove("hidden");

    if (data.sources && data.sources.length > 0) {
      sourcesDiv.innerHTML = data.sources
        .map(
          (s) =>
            `<div class="source"><strong>Page ${s.page}</strong><br>${escapeHtml(
              s.content
            )}</div>`
        )
        .join("");
    }
  } catch (err) {
    answerDiv.textContent = "Error: " + err.message;
    answerDiv.classList.remove("hidden");
  } finally {
    loading.classList.add("hidden");
    askBtn.disabled = false;
  }
}

/* ---------- Helpers ---------- */
function setStatus(msg, type) {
  uploadStatus.textContent = msg;
  uploadStatus.className = "status" + (type ? " " + type : "");
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}