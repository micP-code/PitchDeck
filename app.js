import * as pdfjsLib from "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.7.76/pdf.min.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.7.76/pdf.worker.min.mjs";

const PDF_URL = "slides.pdf";

const canvas = document.getElementById("pdf-canvas");
const ctx = canvas.getContext("2d");
const pageNumEl = document.getElementById("page-num");
const pageCountEl = document.getElementById("page-count");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const zoomInBtn = document.getElementById("zoom-in");
const zoomOutBtn = document.getElementById("zoom-out");

let pdfDoc = null;
let pageNum = 1;
let pageRendering = false;
let pageNumPending = null;
let scale = 1.4;

function fitScale(page) {
  // Fit width to viewport minus padding, but cap at 2x for crispness
  const viewport = page.getViewport({ scale: 1 });
  const available = Math.min(window.innerWidth - 64, 1200);
  return Math.min(available / viewport.width, 2);
}

async function renderPage(num) {
  pageRendering = true;
  const page = await pdfDoc.getPage(num);

  if (scale === "auto") scale = fitScale(page);

  const outputScale = window.devicePixelRatio || 1;
  const viewport = page.getViewport({ scale });

  canvas.width = Math.floor(viewport.width * outputScale);
  canvas.height = Math.floor(viewport.height * outputScale);
  canvas.style.width = Math.floor(viewport.width) + "px";
  canvas.style.height = Math.floor(viewport.height) + "px";

  const transform = outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : null;

  await page.render({ canvasContext: ctx, transform, viewport }).promise;

  pageRendering = false;
  if (pageNumPending !== null) {
    renderPage(pageNumPending);
    pageNumPending = null;
  }
  pageNumEl.textContent = num;
  prevBtn.disabled = num <= 1;
  nextBtn.disabled = num >= pdfDoc.numPages;
}

function queueRender(num) {
  if (pageRendering) pageNumPending = num;
  else renderPage(num);
}

function prev() {
  if (pageNum <= 1) return;
  pageNum--;
  queueRender(pageNum);
}
function next() {
  if (pageNum >= pdfDoc.numPages) return;
  pageNum++;
  queueRender(pageNum);
}

prevBtn.addEventListener("click", prev);
nextBtn.addEventListener("click", next);
zoomInBtn.addEventListener("click", () => { scale = Math.min(scale * 1.2, 4); queueRender(pageNum); });
zoomOutBtn.addEventListener("click", () => { scale = Math.max(scale / 1.2, 0.4); queueRender(pageNum); });

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "PageUp") prev();
  if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
    e.preventDefault();
    next();
  }
});

(async () => {
  try {
    pdfDoc = await pdfjsLib.getDocument(PDF_URL).promise;
    pageCountEl.textContent = pdfDoc.numPages;
    // start with auto-fit
    scale = "auto";
    renderPage(pageNum);
  } catch (err) {
    document.querySelector(".stage").innerHTML =
      `<div style="color:var(--muted);font-family:var(--font-ui);text-align:center;padding:40px">
         Couldn't load <code>slides.pdf</code>. Make sure the file is in the same folder as <code>index.html</code>.
       </div>`;
    console.error(err);
  }
})();
