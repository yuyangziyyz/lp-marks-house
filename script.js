const navToggle = document.querySelector(".nav-toggle");
const spNav = document.querySelector(".sp-nav");
const spNavOverlay = document.querySelector(".sp-nav-overlay");
const brandLink = document.querySelector(".brand");
const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
const casePanels = Array.from(document.querySelectorAll(".case-panel"));
const simForm = document.querySelector("#sim-form");
const simResult = document.querySelector("#sim-result");

if (navToggle && spNav) {
  const closeNav = () => {
    navToggle.setAttribute("aria-expanded", "false");
    spNav.classList.remove("is-open");
    spNav.setAttribute("aria-hidden", "true");
    if (spNavOverlay) spNavOverlay.classList.remove("is-open");
    document.body.classList.remove("is-nav-open");
  };

  navToggle.addEventListener("click", () => {
    const open = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!open));
    spNav.classList.toggle("is-open", !open);
    spNav.setAttribute("aria-hidden", String(open));
    if (spNavOverlay) spNavOverlay.classList.toggle("is-open", !open);
    document.body.classList.toggle("is-nav-open", !open);
  });

  spNav.addEventListener("click", (event) => {
    if (event.target.tagName === "A") closeNav();
  });

  if (spNavOverlay) {
    spNavOverlay.addEventListener("click", closeNav);
  }

  if (brandLink) {
    brandLink.addEventListener("click", closeNav);
  }
}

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

if (simForm && simResult) {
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
}

/* ---- FVアニメーション ---- */
(function () {
  var fvCar = document.getElementById('fv-car');
  if (!fvCar) return;

  var carImg      = fvCar.querySelector('img');
  var slogans     = document.querySelectorAll('.slogan-item');
  var stage       = document.querySelector('.animation-stage');
  var fvContainer = document.querySelector('.fv-container');
  var fvSection   = document.querySelector('.fv-section');

  var carImages = [
    './img/car-01.png',
    './img/car-02.png',
    './img/car-03.png'
  ];

  var carW = 0, stageW = 0;
  var currentIndex = 0, prevIndex = -1;
  var totalCount   = slogans.length;
  var STATE        = { IN: 0, STAY: 1, OUT: 2 };
  var currentState = STATE.IN;
  var stayTimer = 0, stayDuration = 2000;

  function isMobile()  { return window.innerWidth < 768; }
  function isTouch()   { return window.innerWidth < 1025; }
  function speedIn()   { return isMobile() ? 0.2 : 0.4; }
  function speedOut()  { return isMobile() ? 0.3 : 0.6; }
  var phaseStart = 0, phaseEnd = 0, phaseDur = 0, phaseElapsed = 0;
  var current = 0, lastTime = 0;

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  }

  function setCarPos(val) {
    fvCar.style.left = val + 'px';
  }

  function initTurn() {
    stageW = stage.clientWidth;
    carW   = fvCar.offsetWidth || 120;
    carImg.src = carImages[currentIndex];
    slogans.forEach(function (s, i) {
      if (i === currentIndex) {
        s.classList.add('active');
        s.style.clipPath = 'polygon(0 0, 0 0, 0 100%, 0 100%)';
      } else if (i === prevIndex) {
        s.classList.add('active');
        s.style.clipPath = 'polygon(0 0, 100% 0, 100% 100%, 0 100%)';
      } else {
        s.classList.remove('active');
        s.style.clipPath = 'polygon(0 0, 0 0, 0 100%, 0 100%)';
      }
    });
    var stop = isTouch() ? stageW + carW : stageW * 0.9 - carW;
    phaseStart   = -carW;
    phaseEnd     = stop;
    phaseDur     = (stop + carW) / speedIn();
    phaseElapsed = 0;
    current      = phaseStart;
    currentState = STATE.IN;
    setCarPos(current);
  }

  function animate(timestamp) {
    if (!lastTime) lastTime = timestamp;
    var dt   = Math.min(timestamp - lastTime, 50);
    lastTime = timestamp;

    stageW = stage.clientWidth;
    carW   = fvCar.offsetWidth || 120;

    var stop         = isTouch() ? stageW + carW     : stageW * 0.9 - carW;
    var end          = isTouch() ? stageW + carW + 1 : stageW + carW;
    var sloganOffset = isTouch() ? 0                 : stageW * 0.2;
    var sloganW      = isTouch() ? Math.max(1, stageW - carW) : stageW * 0.6;

    if (currentState === STATE.IN) {
      phaseElapsed += dt;
      var t = Math.min(phaseElapsed / phaseDur, 1);
      current = phaseStart + (phaseEnd - phaseStart) * easeInOut(t);
      setCarPos(current);

      var wipe = Math.max(0, Math.min(100, (current - sloganOffset) / sloganW * 100));
      slogans[currentIndex].style.clipPath =
        'polygon(0 0, ' + wipe + '% 0, ' + wipe + '% 100%, 0 100%)';
      if (prevIndex >= 0) {
        slogans[prevIndex].style.clipPath =
          'polygon(' + wipe + '% 0, 100% 0, 100% 100%, ' + wipe + '% 100%)';
      }

      if (t >= 1) {
        currentState = STATE.STAY;
        stayTimer    = 0;
        if (prevIndex >= 0) {
          slogans[prevIndex].classList.remove('active');
          prevIndex = -1;
        }
      }

    } else if (currentState === STATE.STAY) {
      stayTimer += dt;
      if (stayTimer >= stayDuration) {
        phaseStart   = stop;
        phaseEnd     = end;
        phaseDur     = Math.max(1, (end - stop)) / speedOut();
        phaseElapsed = 0;
        currentState = STATE.OUT;
      }

    } else if (currentState === STATE.OUT) {
      phaseElapsed += dt;
      var t = Math.min(phaseElapsed / phaseDur, 1);
      current = phaseStart + (phaseEnd - phaseStart) * easeInOut(t);
      setCarPos(current);
      if (t >= 1) {
        prevIndex    = currentIndex;
        currentIndex = (currentIndex + 1) % totalCount;
        initTurn();
      }
    }

    requestAnimationFrame(animate);
  }

  function startAnimation() {
    requestAnimationFrame(function () {
      stageW = stage.clientWidth;
      carW   = fvCar.offsetWidth || 120;
      initTurn();
      requestAnimationFrame(function (t) {
        lastTime = t;
        requestAnimationFrame(animate);
      });
    });
  }

  function onReady() {
    startAnimation();
  }

  if (carImg.complete && carImg.naturalWidth > 0) {
    onReady();
  } else {
    carImg.addEventListener('load', onReady, { once: true });
  }
}());
