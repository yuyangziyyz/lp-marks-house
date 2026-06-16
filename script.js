const slides = Array.from(document.querySelectorAll(".hero-slide"));
const progressBar = document.querySelector(".circle-progress .bar");
const progressButton = document.querySelector(".circle-progress");
const countLabel = document.querySelector(".slide-count");
const prevButton = document.querySelector(".slide-prev");
const nextButton = document.querySelector(".slide-next");
const navToggle = document.querySelector(".nav-toggle");
const globalNav = document.querySelector(".global-nav");
const headerCta = document.querySelector(".header-cta");
const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
const casePanels = Array.from(document.querySelectorAll(".case-panel"));
const simForm = document.querySelector("#sim-form");
const simResult = document.querySelector("#sim-result");

let activeSlide = 0;
let startedAt = Date.now();
let rafId;
const slideDuration = 5200;
const circumference = 132;

function setSlide(index) {
  activeSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle("is-active", i === activeSlide));
  countLabel.textContent = String(activeSlide + 1).padStart(2, "0");
  startedAt = Date.now();
}

function tickProgress() {
  const elapsed = Date.now() - startedAt;
  const progress = Math.min(elapsed / slideDuration, 1);
  progressBar.style.strokeDashoffset = String(circumference * (1 - progress));
  if (progress >= 1) setSlide(activeSlide + 1);
  rafId = requestAnimationFrame(tickProgress);
}

prevButton.addEventListener("click", () => setSlide(activeSlide - 1));
nextButton.addEventListener("click", () => setSlide(activeSlide + 1));
progressButton.addEventListener("click", () => setSlide(activeSlide + 1));

navToggle.addEventListener("click", () => {
  const open = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", String(!open));
  globalNav.classList.toggle("is-open", !open);
  headerCta.classList.toggle("is-open", !open);
});

globalNav.addEventListener("click", (event) => {
  if (event.target.tagName !== "A") return;
  navToggle.setAttribute("aria-expanded", "false");
  globalNav.classList.remove("is-open");
  headerCta.classList.remove("is-open");
});

tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const target = button.dataset.tab;
    tabButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-selected", String(selected));
    });
    casePanels.forEach((panel) => panel.classList.toggle("is-active", panel.id === target));
  });
});

function formatYen(value) {
  return `${Math.round(value).toLocaleString("ja-JP")}円`;
}

function formatMonths(value) {
  if (!Number.isFinite(value) || value <= 0) return "-";
  return `${Math.ceil(value).toLocaleString("ja-JP")}ヶ月`;
}

simForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const area = Number(document.querySelector("#land-area").value);
  const type = document.querySelector("#use-type").value;
  const spaces = Math.floor(area / 20);

  if (!area || spaces <= 0) {
    simResult.classList.add("is-visible");
    simResult.innerHTML = "<p>20㎡以上の土地面積を入力してください。</p>";
    return;
  }

  const initialCost = spaces * 140000;
  const managementRate = 0.1;
  const typeLabel = type === "hourly" ? "時間貸し駐車場" : "月極駐車場";
  const monthlyRevenue =
    type === "hourly"
      ? 400 * spaces * 0.6 * 30 * (1 - managementRate)
      : 10000 * spaces * 0.9 * (1 - managementRate);
  const annualRevenue = monthlyRevenue * 12;
  const paybackMonths = initialCost / monthlyRevenue;

  simResult.classList.add("is-visible");
  simResult.innerHTML = `
    <div class="result-grid">
      <div class="result-item"><span>土地面積</span><strong>${area.toLocaleString("ja-JP")}㎡</strong></div>
      <div class="result-item"><span>活用タイプ</span><strong>${typeLabel}</strong></div>
      <div class="result-item"><span>駐車可能台数</span><strong>${spaces.toLocaleString("ja-JP")}台</strong></div>
      <div class="result-item"><span>初期投資額</span><strong>${formatYen(initialCost)}</strong></div>
      <div class="result-item"><span>月間想定収益</span><strong>${formatYen(monthlyRevenue)}</strong></div>
      <div class="result-item"><span>年間想定収益</span><strong>${formatYen(annualRevenue)}</strong></div>
      <div class="result-item"><span>投資回収目安</span><strong>${formatMonths(paybackMonths)}</strong></div>
    </div>
  `;
});

setSlide(0);
rafId = requestAnimationFrame(tickProgress);
