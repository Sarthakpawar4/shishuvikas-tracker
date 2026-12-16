// app.js
// Visual Mobile App Controller: Tab Navigation, Progress Rings, Domain Bars, Heatmap, WHO Curve Canvas & AI Fallback

const STORAGE_KEY = "shishuvikas_data_v1";
const CONSENT_KEY = "shishuvikas_dpdp_consent_v1";
const SB_CONFIG_KEY = "shishuvikas_sb_config_v1";
const GEMINI_KEY_STORAGE = "shishuvikas_gemini_key_v1";

const GEMINI_MODEL_CHAIN = [
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.0-flash"
];

let currentLang = "en";
let activeChartMetric = "weight";
let appState = loadState();
let supabaseClient = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { activeChildId: null, children: [] };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
}

function getActiveChild() {
  return appState.children.find(c => c.id === appState.activeChildId) || null;
}

// TAB SWITCHER
window.switchTab = function (tabName) {
  document.querySelectorAll(".tab-view").forEach(el => el.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(btn => btn.classList.remove("active"));
  document.getElementById(`tab-${tabName}`)?.classList.add("active");
  document.querySelector(`.nav-btn[data-tab="${tabName}"]`)?.classList.add("active");

  if (tabName === "growth") {
    drawWHOGrowthChart(activeChartMetric);
  }
};

document.addEventListener("DOMContentLoaded", () => {
  applyLanguage("en");
  checkConsent();
  renderDangerSigns();
  renderSwarnaprashan();
  initInputs();
  initSettingsAndKeys();

  if (appState.children.length === 0) {
    document.getElementById("newChildCard").classList.remove("hidden");
  } else {
    renderChildSelector();
    loadActiveChildIntoUI();
  }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
});

// 1. DPDP CONSENT
function checkConsent() {
  const agreed = localStorage.getItem(CONSENT_KEY);
  const modal = document.getElementById("consentModal");
  document.getElementById("reviewerInfo").textContent =
    `${APP_DATA.metadata.lastReviewedBy} (${APP_DATA.metadata.lastReviewedDate})`;

  if (!agreed) modal.classList.remove("hidden");

  document.getElementById("consentAgreeBtn").addEventListener("click", () => {
    localStorage.setItem(CONSENT_KEY, new Date().toISOString());
    modal.classList.add("hidden");
  });
}

// 2. MULTILINGUAL TOGGLE
function applyLanguage(lang) {
  currentLang = lang;
  const t = APP_DATA.i18n[lang] || APP_DATA.i18n.en;

  document.querySelectorAll(".lang-pill button").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
  });

  document.getElementById("topDisclaimer").textContent = t.disclaimer;
  document.getElementById("consentTitle").textContent = t.consentTitle;
  document.getElementById("consentBody").textContent = t.consentBody;
  document.getElementById("consentAgreeBtn").textContent = t.consentAgree;
  document.getElementById("deleteAllDataBtn").textContent = t.deleteAllBtn;
  document.getElementById("dangerHeaderText").textContent = t.dangerHeader;
  document.getElementById("dangerSubText").textContent = t.dangerSub;
  document.getElementById("swarnaWarningBox").textContent = t.swarnaprashanWarning;
  document.getElementById("swarnaNoteBox").textContent = t.swarnaprashanNote;
  document.getElementById("vaccineVerifyText").textContent = t.vaccineVerifyNote;
}

document.querySelectorAll(".lang-pill button").forEach(btn => {
  btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
});

// 3. MULTI-CHILD PROFILES
function renderChildSelector() {
  const select = document.getElementById("childSelect");
  select.innerHTML = "";
  appState.children.forEach(child => {
    const opt = document.createElement("option");
    opt.value = child.id;
    opt.textContent = child.name;
    if (child.id === appState.activeChildId) opt.selected = true;
    select.appendChild(opt);
  });
}

document.getElementById("childSelect").addEventListener("change", (e) => {
  appState.activeChildId = e.target.value;
  saveState();
  loadActiveChildIntoUI();
});

document.getElementById("quickAddChildBtn").addEventListener("click", () => {
  document.getElementById("newChildCard").classList.toggle("hidden");
});
document.getElementById("closeNewChildBtn").addEventListener("click", () => {
  document.getElementById("newChildCard").classList.add("hidden");
});

document.getElementById("newChildForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const newChild = {
    id: "child_" + Date.now(),
    name: document.getElementById("childNameInput").value.trim(),
    dob: document.getElementById("childDobInput").value,
    sex: document.getElementById("childSexInput").value,
    gestationalWeeks: Number(document.getElementById("childGestInput").value) || 40,
    region: document.getElementById("childRegionInput").value,
    dietType: document.getElementById("childDietInput").value,
    allergies: document.getElementById("childAllergyInput").value.trim(),
    achievedMilestones: [],
    completedVaccines: [],
    logs: []
  };

  appState.children.push(newChild);
  appState.activeChildId = newChild.id;
  saveState();
  renderChildSelector();
  document.getElementById("newChildCard").classList.add("hidden");
  document.getElementById("newChildForm").reset();
  loadActiveChildIntoUI();
});

function loadActiveChildIntoUI() {
  const child = getActiveChild();
  if (!child) return;

  const ages = ClinicalEngine.calculateAges(child.dob, child.gestationalWeeks);
  document.getElementById("childAvatar").textContent = child.name.charAt(0).toUpperCase();

  const wholeMonths = Math.floor(ages.chronoMonths);
  const remDays = Math.round((ages.chronoMonths - wholeMonths) * 30.4);
  let subText = `${wholeMonths} Months ${remDays} days`;
  if (ages.correctionApplied) {
    subText += ` • Corrected: ${ages.correctedMonths}m`;
  }
  document.getElementById("headerAgeSub").textContent = subText;
  document.getElementById("dietRegionTag").textContent = `${child.dietType.toUpperCase()} • ${child.region.split(" ")[0]}`;

  document.getElementById("headCircWrapper").classList.toggle("hidden", ages.effectiveAgeMonths > 24);

  if (child.logs.length > 0) {
    const last = child.logs[child.logs.length - 1];
    setSliderAndNum("weight", last.weightKg);
    setSliderAndNum("length", last.lengthCm);
    if (last.headCircCm) setSliderAndNum("hc", last.headCircCm);
  }

  renderProgressDashboard(child, ages.effectiveAgeMonths);
  renderMilestoneBrackets(child, ages.effectiveAgeMonths);
  renderMilestoneHeatmap(child, ages.effectiveAgeMonths);
  renderVaccines(child, ages.chronoMonths);
  renderFeedingRules(ages.effectiveAgeMonths);
  drawWHOGrowthChart(activeChartMetric);
}

// 4. PROGRESS RING & DOMAIN BARS
function renderProgressDashboard(child, effectiveAgeMonths) {
  const achievedSet = new Set(child.achievedMilestones || []);
  const dueByNow = APP_DATA.milestones.filter(m => m.expectedRange[0] <= Math.max(3, effectiveAgeMonths));
  const achievedCount = dueByNow.filter(m => achievedSet.has(m.id)).length;
  const pct = dueByNow.length ? Math.round((achievedCount / dueByNow.length) * 100) : 0;

  document.getElementById("overallPctText").textContent = `${pct}%`;
  const circumference = 264;
  const offset = circumference - (pct / 100) * circumference;
  document.getElementById("overallRingCircle").style.strokeDashoffset = offset;

  const bracketLabel =
    effectiveAgeMonths <= 3 ? "0–3 Months" :
    effectiveAgeMonths <= 6 ? "4–6 Months" :
    effectiveAgeMonths <= 9 ? "7–9 Months" :
    effectiveAgeMonths <= 12 ? "10–12 Months" :
    effectiveAgeMonths <= 18 ? "13–18 Months" :
    effectiveAgeMonths <= 24 ? "19–24 Months" : "25–36 Months";
  document.getElementById("activeBracketBadge").textContent = bracketLabel;

  const domains = [
    { name: "Gross Motor", color: "#ec4899" },
    { name: "Fine Motor", color: "#10b981" },
    { name: "Language", color: "#8b5cf6" },
    { name: "Personal-Social", color: "#f59e0b" }
  ];

  document.getElementById("domainBarsContainer").innerHTML = domains.map(d => {
    const dItems = dueByNow.filter(m => m.domain === d.name);
    const dDone = dItems.filter(m => achievedSet.has(m.id)).length;
    const dPct = dItems.length ? Math.round((dDone / dItems.length) * 100) : 0;
    return `
      <div class="d-bar-row">
        <div class="d-bar-label">
          <span>${d.name}</span>
          <span style="color:var(--muted);">${dDone}/${dItems.length}</span>
        </div>
        <div class="d-bar-track">
          <div class="d-bar-fill" style="width:${dPct}%; background:${d.color};"></div>
        </div>
      </div>
    `;
  }).join("");
}

// 5. MILESTONE PROGRESS HEATMAP
function renderMilestoneHeatmap(child, effectiveAgeMonths) {
  const achievedSet = new Set(child.achievedMilestones || []);
  const windows = [
    { label: "1–4m", min: 1, max: 4 },
    { label: "5–8m", min: 5, max: 8 },
    { label: "9–12m", min: 9, max: 12 },
    { label: "13–18m", min: 13, max: 18 },
    { label: "19–36m", min: 19, max: 36 }
  ];
  const domains = ["Gross Motor", "Fine Motor", "Language", "Personal-Social"];

  let html = `<div></div>` + windows.map(w => `<div style="text-align:center; font-weight:700; color:var(--muted);">${w.label}</div>`).join("");

  domains.forEach(dom => {
    html += `<div style="font-weight:700; color:var(--text);">${dom.split(" ")[0]}</div>`;
    windows.forEach(w => {
      const items = APP_DATA.milestones.filter(m => m.domain === dom && m.expectedRange[1] >= w.min && m.expectedRange[1] <= w.max);
      if (items.length === 0) {
        html += `<div class="hm-cell hm-future">—</div>`;
        return;
      }
      const done = items.filter(m => achievedSet.has(m.id)).length;
      const allDone = done === items.length;
      const isOverdue = !allDone && effectiveAgeMonths > w.max + 2;
      const cls = allDone ? "hm-done" : isOverdue ? "hm-overdue" : effectiveAgeMonths >= w.min ? "hm-window" : "hm-future";
      html += `<div class="hm-cell ${cls}">${done}/${items.length}</div>`;
    });
  });

  document.getElementById("milestoneHeatmap").innerHTML = html;
}

// 6. AGE-BRACKET ACCORDION CHECKLISTS
function renderMilestoneBrackets(child, effectiveAgeMonths) {
  const achievedSet = new Set(child.achievedMilestones || []);
  const brackets = [
    { id: "b1", label: "0–3 Months", min: 0, max: 3 },
    { id: "b2", label: "4–6 Months", min: 4, max: 6 },
    { id: "b3", label: "7–9 Months", min: 7, max: 9 },
    { id: "b4", label: "10–12 Months", min: 10, max: 12 },
    { id: "b5", label: "13–18 Months", min: 13, max: 18 },
    { id: "b6", label: "19–36 Months", min: 19, max: 38 }
  ];

  document.getElementById("milestoneBracketsContainer").innerHTML = brackets.map(b => {
    const items = APP_DATA.milestones.filter(m => m.expectedRange[1] >= b.min && m.expectedRange[1] <= b.max);
    const done = items.filter(m => achievedSet.has(m.id)).length;
    const isCurrent = effectiveAgeMonths >= b.min && effectiveAgeMonths <= b.max + 2;
    const statusText = done === items.length ? "All complete!" : isCurrent ? "Current Focus" : `${items.length - done} Pending`;

    return `
      <details class="bracket-card" ${isCurrent ? "open" : ""}>
        <summary class="bracket-top" style="list-style:none;">
          <div>
            <strong style="font-size:0.95rem;">${b.label}</strong>
            <div style="font-size:0.78rem; color:${done === items.length ? "var(--teal-dark)" : "var(--muted)"}; font-weight:600;">${statusText}</div>
          </div>
          <div class="bracket-badge">${done}/${items.length}</div>
        </summary>
        <div style="margin-top:10px; border-top:1px solid var(--border); padding-top:6px;">
          ${items.map(m => `
            <div class="check-item">
              <input type="checkbox" class="ms-cb" value="${m.id}" id="ms_${m.id}" ${achievedSet.has(m.id) ? "checked" : ""} />
              <label for="ms_${m.id}" style="color:var(--text); font-weight:500; margin:0;">
                <span style="font-size:0.72rem; font-weight:700; color:var(--teal-dark);">[${m.domain}]</span> ${m.title}
                <span style="color:var(--muted); font-size:0.75rem;">(${m.expectedRange[0]}–${m.expectedRange[1]}m)</span>
              </label>
            </div>
          `).join("")}
        </div>
      </details>
    `;
  }).join("");
}

// 7. WHO LMS GROWTH CURVE CANVAS
document.getElementById("chartMetricTabs").addEventListener("click", (e) => {
  if (!e.target.dataset.metric) return;
  activeChartMetric = e.target.dataset.metric;
  document.querySelectorAll("#chartMetricTabs button").forEach(b => b.classList.remove("active"));
  e.target.classList.add("active");
  drawWHOGrowthChart(activeChartMetric);
});

function drawWHOGrowthChart(metric) {
  const canvas = document.getElementById("whoChartCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const child = getActiveChild();
  const sex = child?.sex === "female" ? "female" : "male";
  const table =
    metric === "weight" ? APP_DATA.whoLMS.weightForAge[sex] :
    metric === "length" ? APP_DATA.whoLMS.lengthForAge[sex] :
    APP_DATA.whoLMS.headCircForAge[sex];

  const maxMonths = metric === "head" ? 24 : 36;
  const ages = Object.keys(table).map(Number).filter(m => m <= maxMonths);

  const getValForZ = (lms, z) => {
    const [L, M, S] = lms;
    return Math.abs(L) < 1e-6 ? M * Math.exp(S * z) : M * Math.pow(1 + L * S * z, 1 / L);
  };

  const valsPlus2 = ages.map(a => getValForZ(table[a], 2));
  const valsMed = ages.map(a => getValForZ(table[a], 0));
  const valsMinus2 = ages.map(a => getValForZ(table[a], -2));

  const minY = Math.floor(Math.min(...valsMinus2) * 0.92);
  const maxY = Math.ceil(Math.max(...valsPlus2) * 1.05);

  const padL = 36, padR = 16, padT = 16, padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toX = m => padL + (m / maxMonths) * plotW;
  const toY = v => padT + plotH - ((v - minY) / (maxY - minY)) * plotH;

  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  ctx.font = "11px sans-serif";
  ctx.fillStyle = "#64748b";
  for (let i = 0; i <= 4; i++) {
    const v = minY + (i / 4) * (maxY - minY);
    const y = toY(v);
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(W - padR, y);
    ctx.stroke();
    ctx.fillText(v.toFixed(0), 6, y + 4);
  }

  ctx.beginPath();
  ages.forEach((a, i) => (i === 0 ? ctx.moveTo(toX(a), toY(valsPlus2[i])) : ctx.lineTo(toX(a), toY(valsPlus2[i]))));
  for (let i = ages.length - 1; i >= 0; i--) {
    ctx.lineTo(toX(ages[i]), toY(valsMinus2[i]));
  }
  ctx.closePath();
  ctx.fillStyle = "rgba(59, 130, 246, 0.12)";
  ctx.fill();

  ctx.beginPath();
  ages.forEach((a, i) => (i === 0 ? ctx.moveTo(toX(a), toY(valsMed[i])) : ctx.lineTo(toX(a), toY(valsMed[i]))));
  ctx.strokeStyle = "#93c5fd";
  ctx.lineWidth = 2;
  ctx.stroke();

  for (let m = 0; m <= maxMonths; m += 6) {
    ctx.fillText(`${m}m`, toX(m) - 8, H - 6);
  }

  if (!child || child.logs.length === 0) return;
  const points = child.logs
    .map(l => {
      const val = metric === "weight" ? l.weightKg : metric === "length" ? l.lengthCm : l.headCircCm;
      const res = metric === "weight" ? l.growth?.results?.weightForAge : metric === "length" ? l.growth?.results?.lengthForAge : l.growth?.results?.headCircForAge;
      return val && l.effectiveAgeMonths <= maxMonths ? { m: l.effectiveAgeMonths, val, res } : null;
    })
    .filter(Boolean);

  if (points.length > 0) {
    ctx.beginPath();
    points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(toX(p.m), toY(p.val)) : ctx.lineTo(toX(p.m), toY(p.val))));
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    points.forEach(p => {
      ctx.beginPath();
      ctx.arc(toX(p.m), toY(p.val), 5, 0, Math.PI * 2);
      const z = p.res?.z ?? 0;
      ctx.fillStyle = Math.abs(z) > 2 ? "#dc2626" : "#10b981";
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    const latest = points[points.length - 1];
    document.getElementById("growthPercentileText").textContent =
      latest.res ? `${latest.res.percentile}th %ile (z=${latest.res.z})` : `${latest.val}`;

    if (points.length >= 2) {
      const diff = points[points.length - 1].val - points[points.length - 2].val;
      document.getElementById("growthTrendArrow").textContent = diff > 0 ? "↗ Increasing" : diff === 0 ? "→ Steady" : "↘ Decreasing";
    } else {
      document.getElementById("growthTrendArrow").textContent = "● Baseline";
    }
  }
}

// 8. DANGER SIGNS, SLIDERS, VACCINES & FEEDING RULES
function renderDangerSigns() {
  const container = document.getElementById("dangerCheckboxList");
  container.innerHTML = APP_DATA.dangerSigns.map(d => `
    <div class="check-item">
      <input type="checkbox" class="danger-cb" value="${d.id}" id="dg_${d.id}" />
      <label for="dg_${d.id}" style="color:var(--text); font-weight:500; margin:0;">${d.label}</label>
    </div>
  `).join("");

  container.addEventListener("change", () => {
    const child = getActiveChild();
    const chrono = child ? ClinicalEngine.calculateAges(child.dob, child.gestationalWeeks).chronoMonths : 0;
    const checked = [...document.querySelectorAll(".danger-cb:checked")].map(el => el.value);
    const triggered = ClinicalEngine.evaluateDangerSigns(checked, chrono);

    const banner = document.getElementById("dangerBanner");
    const list = document.getElementById("dangerTriggeredList");
    if (triggered.length > 0) {
      list.innerHTML = triggered.map(item => `<li>${item}</li>`).join("");
      banner.classList.remove("hidden");
    } else {
      banner.classList.add("hidden");
    }
  });
}

function setSliderAndNum(prefix, val) {
  document.getElementById(`${prefix}Slider`).value = val;
  document.getElementById(`${prefix}Num`).value = val;
  document.getElementById(`${prefix}Val`).textContent = val;
}

function initInputs() {
  ["weight", "length", "hc"].forEach(prefix => {
    const slider = document.getElementById(`${prefix}Slider`);
    const num = document.getElementById(`${prefix}Num`);
    const label = document.getElementById(`${prefix}Val`);

    slider.addEventListener("input", () => { num.value = slider.value; label.textContent = slider.value; });
    num.addEventListener("input", () => { slider.value = num.value; label.textContent = num.value; });
  });
}

function renderVaccines(child, chronoMonths) {
  const container = document.getElementById("vaccineChecklist");
  const statuses = ClinicalEngine.evaluateVaccines(chronoMonths, child.completedVaccines || []);

  let html = statuses.map(v => `
    <div class="check-item">
      <input type="checkbox" class="vac-cb" value="${v.id}" id="vac_${v.id}" ${v.status === "completed" ? "checked" : ""} />
      <label for="vac_${v.id}" style="color:var(--text); font-weight:500; margin:0;">
        <span class="badge badge-${v.status}">${v.status.toUpperCase()}</span>
        <strong>${v.ageLabel}:</strong> ${v.vaccines.join(", ")}
      </label>
    </div>
  `).join("");

  html += `<div style="margin-top:12px; padding-top:10px; border-top:1px dashed #cbd5e1;">
    <strong style="font-size:0.82rem; color:var(--teal-dark);">Optional / Regional Vaccines (Discuss with Pediatrician):</strong>
    ${APP_DATA.immunization.optionalAndRegional.map(o => `
      <div style="font-size:0.8rem; margin-top:4px; color:var(--muted);">
        • <strong>${o.vaccine}</strong> (≥${o.minMonths}m): ${o.note}
      </div>
    `).join("")}
  </div>`;

  container.innerHTML = html;
  container.querySelectorAll(".vac-cb").forEach(cb => {
    cb.addEventListener("change", () => {
      child.completedVaccines = [...document.querySelectorAll(".vac-cb:checked")].map(el => el.value);
      saveState();
      renderVaccines(child, chronoMonths);
    });
  });
}

function renderFeedingRules(effectiveAgeMonths) {
  const box = document.getElementById("feedingRulesBox");
  const t = APP_DATA.i18n[currentLang] || APP_DATA.i18n.en;

  if (effectiveAgeMonths < 6) {
    box.innerHTML = `<strong>${APP_DATA.feedingSafety.zeroToSix}</strong>`;
  } else if (effectiveAgeMonths < 12) {
    box.innerHTML = `
      <strong>6–12 Months Complementary Feeding Safety Rules:</strong>
      <ul style="margin:6px 0; padding-left:18px;">
        ${APP_DATA.feedingSafety.sixToTwelveRules.map(r => `<li>${r}</li>`).join("")}
      </ul>
      <div style="font-size:0.78rem; color:#78350f; margin-top:6px;">${t.milkTradNote}</div>
    `;
  } else {
    box.innerHTML = `
      <strong>12+ Months Toddler & Child Feeding:</strong>
      <p style="margin:4px 0;">Whole boiled cow's milk may now be offered as a drink alongside balanced family meals. Continue avoiding choking hazards (whole nuts, whole grapes, hard raw chunks).</p>
      <div style="font-size:0.78rem; color:#78350f;">${t.milkTradNote}</div>
    `;
  }
}

// 9. SAVE MILESTONES & RUN FULL ANALYSIS (Supports AIza & AQ... keys + Model Fallback)
async function callGeminiWithFallback(safePayload, apiKey) {
  const cleanKey = (apiKey || "").trim();
  if (!cleanKey) throw new Error("Offline mode");

  const langInstruction =
    safePayload.language === "hi" ? "Respond in simple, warm Hindi (Devanagari script)." :
    safePayload.language === "mr" ? "Respond in simple, warm Marathi (Devanagari script)." :
    "Respond in simple, warm English.";

  const systemPrompt = `
You are an educational pediatric nutrition and Ayurvedic lifestyle assistant for parents in India.
${langInstruction}
STRICT SAFETY RULES:
1. NEVER recommend medicine names, syrups, supplements, herbal drops, or dosages.
2. NEVER diagnose or give fever/illness treatment advice.
3. If ageMonths < 6: Recommend ONLY exclusive breastfeeding and gentle lactation-supporting home meals for the mother.
4. If ageMonths >= 6 and < 12: Suggest region-appropriate complementary foods (${safePayload.region}, ${safePayload.dietType}) plus continued breastfeeding. Remind: NO cow's milk as a main drink before 12m, NO honey, NO added salt/sugar, mash foods to prevent choking.
5. Keep response under 200 words with 3 bullet sections: Regional Food Ideas, Gentle Ayurvedic Dinacharya Tip (no internal herbs), and Plain-Language Progress Summary.
6. End with: "Educational tool, not medical advice."
`.trim();

  const userPrompt = `Anonymized Child Profile: ${JSON.stringify(safePayload)}`;
  const isVertexAQKey = cleanKey.startsWith("AQ.");

  for (const modelId of GEMINI_MODEL_CHAIN) {
    try {
      const endpoint = isVertexAQKey
        ? `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(modelId)}:generateContent?key=${encodeURIComponent(cleanKey)}`
        : `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent?key=${encodeURIComponent(cleanKey)}`;

      const requestBody = isVertexAQKey
        ? { contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }], generationConfig: { temperature: 0.4, maxOutputTokens: 450 } }
        : { systemInstruction: { parts: [{ text: systemPrompt }] }, contents: [{ role: "user", parts: [{ text: userPrompt }] }], generationConfig: { temperature: 0.4, maxOutputTokens: 450 } };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody)
      });
      if (!res.ok) continue;
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text && text.trim()) return { text: text.trim(), modelUsed: modelId };
    } catch (e) {}
  }
  throw new Error("Fallback to offline engine");
}

async function runFullEvaluation(saveNewGrowthLog = true) {
  const child = getActiveChild();
  if (!child) return alert("Please add a child profile first.");

  const ages = ClinicalEngine.calculateAges(child.dob, child.gestationalWeeks);
  const weightKg = Number(document.getElementById("weightNum").value);
  const lengthCm = Number(document.getElementById("lengthNum").value);
  const headCircCm = ages.effectiveAgeMonths <= 24 ? Number(document.getElementById("hcNum").value) : null;
  const notes = document.getElementById("parentNotesInput").value.trim();
  const regressionReported = document.getElementById("regressionCheck").checked;

  const achievedNow = [...document.querySelectorAll(".ms-cb:checked")].map(el => el.value);
  const vaccinesNow = [...document.querySelectorAll(".vac-cb:checked")].map(el => el.value);

  const redFlags = ClinicalEngine.evaluateMilestones(
    ages.effectiveAgeMonths,
    achievedNow,
    regressionReported,
    child.achievedMilestones || []
  );

  const growth = ClinicalEngine.evaluateGrowth({
    sex: child.sex,
    effectiveAgeMonths: ages.effectiveAgeMonths,
    weightKg,
    lengthCm,
    headCircCm,
    previousLogs: child.logs
  });
  growth.currentWeightKg = weightKg;

  document.getElementById("redFlagContainer").innerHTML = redFlags.length
    ? `<div class="redflag-box"><strong>Developmental Screening Alerts:</strong><ul style="margin:4px 0; padding-left:18px;">${redFlags.map(f => `<li>${f.message}</li>`).join("")}</ul></div>`
    : "";

  document.getElementById("growthFlagContainer").innerHTML = growth.flags.length
    ? `<div class="redflag-box"><strong>WHO Growth Alerts:</strong><ul style="margin:4px 0; padding-left:18px;">${growth.flags.map(f => `<li>${f}</li>`).join("")}</ul></div>`
    : "";

  const prevLog = child.logs.length > 0 ? child.logs[child.logs.length - 1] : null;
  const newMilestonesCount = achievedNow.filter(id => !(child.achievedMilestones || []).includes(id)).length;

  child.achievedMilestones = achievedNow;
  child.completedVaccines = vaccinesNow;

  if (saveNewGrowthLog) {
    child.logs.push({
      entryDate: new Date().toISOString().split("T")[0],
      effectiveAgeMonths: ages.effectiveAgeMonths,
      weightKg,
      lengthCm,
      headCircCm,
      notes,
      growth,
      redFlagsCount: redFlags.length
    });
  }
  saveState();

  renderProgressDashboard(child, ages.effectiveAgeMonths);
  renderMilestoneBrackets(child, ages.effectiveAgeMonths);
  renderMilestoneHeatmap(child, ages.effectiveAgeMonths);
  drawWHOGrowthChart(activeChartMetric);

  document.getElementById("allZScoresList").innerHTML = Object.entries(growth.results)
    .filter(([, v]) => v && v.z !== null)
    .map(([k, v]) => `<strong>${k}:</strong> z=${v.z} (~${v.percentile}th %ile)`)
    .join(" • ");

  const aiBox = document.getElementById("aiGuidanceBox");
  aiBox.textContent = "Updating regional nutrition & progress report...";

  const anonPayload = {
    ageMonths: ages.effectiveAgeMonths,
    isPretermCorrected: ages.correctionApplied,
    sex: child.sex,
    region: child.region,
    dietType: child.dietType,
    allergies: child.allergies || "None",
    weightZ: growth.results.weightForAge?.z ?? "N/A",
    lengthZ: growth.results.lengthForAge?.z ?? "N/A",
    headCircZ: growth.results.headCircForAge?.z ?? "N/A",
    weightDeltaKg: prevLog ? +(weightKg - prevLog.weightKg).toFixed(2) : "First entry",
    newMilestonesCount,
    language: currentLang
  };

  try {
    const result = await callGeminiWithFallback(anonPayload, localStorage.getItem(GEMINI_KEY_STORAGE) || "");
    aiBox.textContent = `${result.text}\n\n[Generated via ${result.modelUsed}]`;
  } catch (e) {
    aiBox.textContent = ClinicalEngine.generateOfflineGuidance({
      effectiveAgeMonths: ages.effectiveAgeMonths,
      region: child.region,
      dietType: child.dietType,
      allergies: child.allergies,
      growth,
      redFlags,
      previousLogs: child.logs.slice(0, -1)
    });
  }

  switchTab("today");
}

document.getElementById("saveMilestonesBtn").addEventListener("click", () => runFullEvaluation(false));
document.getElementById("analyzeBtn").addEventListener("click", () => runFullEvaluation(true));

// 10. SWARNAPRASHAN 2027, .ICS, PDF, WHATSAPP & SUPABASE SYNC
function renderSwarnaprashan() {
  const next = ClinicalEngine.getNextSwarnaprashan2027();
  document.getElementById("nextSwarnaHighlight").textContent =
    `Next 2027 Pushya Nakshatra: ${next.display} | ${next.windowIST}${next.yoga ? ` (${next.yoga})` : ""}`;
  document.getElementById("swarnaAllDates").innerHTML = APP_DATA.swarnaprashan.dates2027
    .map(d => `<li><strong>${d.display}:</strong> ${d.windowIST}${d.yoga ? ` — <em>${d.yoga}</em>` : ""}</li>`)
    .join("");
}

document.getElementById("exportICSBtn").addEventListener("click", () => {
  const child = getActiveChild();
  if (!child) return alert("Select a child profile first.");
  const icsContent = ClinicalEngine.buildICSFile(child.dob, child.name);
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${child.name.replace(/\s+/g, "_")}_IAP_Reminders.ics`;
  link.click();
});

document.getElementById("printSummaryBtn").addEventListener("click", () => window.print());

document.getElementById("whatsappShareBtn").addEventListener("click", () => {
  const child = getActiveChild();
  if (!child) return alert("Select a child profile first.");
  const ages = ClinicalEngine.calculateAges(child.dob, child.gestationalWeeks);
  const lastLog = child.logs[child.logs.length - 1];
  const msg = [
    `*ShishuVikas Pediatric Summary*`,
    `Child: ${child.name} (${child.sex})`,
    `Age: ${ages.chronoMonths}m${ages.correctionApplied ? ` (Corrected: ${ages.correctedMonths}m)` : ""}`,
    lastLog ? `Weight: ${lastLog.weightKg} kg (z=${lastLog.growth.results.weightForAge?.z ?? "N/A"}) | Length: ${lastLog.lengthCm} cm` : "",
    `Milestones Achieved: ${(child.achievedMilestones || []).length}/${APP_DATA.milestones.length}`,
    `Disclaimer: Educational tool, not medical advice.`
  ].filter(Boolean).join("\n");
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
});

function initSettingsAndKeys() {
  const keyInput = document.getElementById("geminiApiKeyInput");
  if (keyInput) {
    keyInput.value = localStorage.getItem(GEMINI_KEY_STORAGE) || "";
    keyInput.addEventListener("change", () => localStorage.setItem(GEMINI_KEY_STORAGE, keyInput.value.trim()));
  }
  try {
    const cfg = JSON.parse(localStorage.getItem(SB_CONFIG_KEY) || "{}");
    if (cfg.url) document.getElementById("sbUrlInput").value = cfg.url;
    if (cfg.key) document.getElementById("sbKeyInput").value = cfg.key;
  } catch (e) {}
}

function getSupabase() {
  const url = document.getElementById("sbUrlInput").value.trim();
  const key = document.getElementById("sbKeyInput").value.trim();
  if (!url || !key || !window.supabase) return null;
  localStorage.setItem(SB_CONFIG_KEY, JSON.stringify({ url, key }));
  if (!supabaseClient) supabaseClient = window.supabase.createClient(url, key);
  return supabaseClient;
}

document.getElementById("sbSignUpBtn").addEventListener("click", async () => {
  const sb = getSupabase();
  if (!sb) return alert("Enter Supabase URL and Anon Key.");
  const { error } = await sb.auth.signUp({
    email: document.getElementById("sbEmailInput").value.trim(),
    password: document.getElementById("sbPassInput").value
  });
  document.getElementById("syncStatusText").textContent = error ? error.message : "Check email to confirm, then click Sign In & Sync.";
});

document.getElementById("sbLoginBtn").addEventListener("click", async () => {
  const sb = getSupabase();
  if (!sb) return alert("Enter Supabase URL and Anon Key.");
  const { data: authData, error: authErr } = await sb.auth.signInWithPassword({
    email: document.getElementById("sbEmailInput").value.trim(),
    password: document.getElementById("sbPassInput").value
  });
  if (authErr) {
    document.getElementById("syncStatusText").textContent = authErr.message;
    return;
  }
  const { error: upsertErr } = await sb
    .from("child_tracker_backups")
    .upsert({ user_id: authData.user.id, payload: appState, updated_at: new Date().toISOString() });
  document.getElementById("syncStatusText").textContent = upsertErr ? upsertErr.message : `Synced at ${new Date().toLocaleTimeString()}`;
});

document.getElementById("deleteAllDataBtn").addEventListener("click", async () => {
  if (!confirm("Permanently delete all child profiles, API keys, and logs from this device and cloud backup?")) return;
  try {
    const sb = getSupabase();
    if (sb) {
      const { data: { user } } = await sb.auth.getUser();
      if (user) {
        await sb.from("child_tracker_backups").delete().eq("user_id", user.id);
        await sb.auth.signOut();
      }
    }
  } catch (e) {}
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(CONSENT_KEY);
  localStorage.removeItem(GEMINI_KEY_STORAGE);
  appState = { activeChildId: null, children: [] };
  location.reload();
});