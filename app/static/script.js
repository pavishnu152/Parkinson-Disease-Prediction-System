const form = document.getElementById("predict-form");
const predictButton = document.getElementById("predict-btn");
const buttonText = document.getElementById("btn-text");
const spinner = document.getElementById("spinner");
const resultBoard = document.getElementById("result-board");

const mriInput = document.getElementById("mri-input");
const handwritingInput = document.getElementById("handwriting-input");
const mriDropzone = document.getElementById("mri-dropzone");
const handwritingDropzone = document.getElementById("handwriting-dropzone");
const mriPreview = document.getElementById("mri-preview");
const handwritingPreview = document.getElementById("handwriting-preview");

function setLoadingState(isLoading) {
    predictButton.disabled = isLoading;
    spinner.classList.toggle("hidden", !isLoading);
    buttonText.textContent = isLoading ? "Analyzing MRI + handwriting..." : "Run Dual Prediction";
}

function showPreview(file, imageNode) {
    const objectUrl = URL.createObjectURL(file);
    imageNode.src = objectUrl;
    imageNode.classList.remove("hidden");
    imageNode.onload = () => URL.revokeObjectURL(objectUrl);
}

function validateImageFile(file) {
    return !!file && file.type.startsWith("image/");
}

function bindInputPreview(inputNode, previewNode) {
    inputNode.addEventListener("change", () => {
        const file = inputNode.files && inputNode.files[0];
        if (!validateImageFile(file)) {
            inputNode.value = "";
            previewNode.classList.add("hidden");
            return;
        }
        showPreview(file, previewNode);
    });
}

function bindDropzone(dropzone, inputNode, previewNode) {
    ["dragenter", "dragover"].forEach((eventName) => {
        dropzone.addEventListener(eventName, (event) => {
            event.preventDefault();
            dropzone.classList.add("drag-active");
        });
    });

    ["dragleave", "drop"].forEach((eventName) => {
        dropzone.addEventListener(eventName, (event) => {
            event.preventDefault();
            dropzone.classList.remove("drag-active");
        });
    });

    dropzone.addEventListener("drop", (event) => {
        const files = event.dataTransfer && event.dataTransfer.files;
        if (!files || !files.length || !validateImageFile(files[0])) {
            return;
        }
        inputNode.files = files;
        showPreview(files[0], previewNode);
    });

    dropzone.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputNode.click();
        }
    });
}

bindInputPreview(mriInput, mriPreview);
bindInputPreview(handwritingInput, handwritingPreview);
bindDropzone(mriDropzone, mriInput, mriPreview);
bindDropzone(handwritingDropzone, handwritingInput, handwritingPreview);

form.addEventListener("submit", (event) => {
    const hasMRI = mriInput.files && mriInput.files.length && validateImageFile(mriInput.files[0]);
    const hasHandwriting =
        handwritingInput.files && handwritingInput.files.length && validateImageFile(handwritingInput.files[0]);

    if (!hasMRI || !hasHandwriting) {
        event.preventDefault();
        alert("Please upload both MRI and handwriting images.");
        return;
    }

    setLoadingState(true);
});

const serverResultNode = document.getElementById("server-result");
if (serverResultNode) {
    try {
        const result = JSON.parse(serverResultNode.textContent);
        if (result) {
            resultBoard.classList.remove("hidden");
        }
    } catch (error) {
        // Keep server-rendered result state if JSON is unavailable.
    }
}
