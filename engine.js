// engine.js
// Deterministic Pediatric & Ayurvedic Clinical Rules Engine (100% Offline-Capable)

const ClinicalEngine = {
  // 1. CALCULATE CHRONOLOGICAL & CORRECTED AGE
  calculateAges(dobStr, gestationalWeeks = 40, referenceDateStr = null) {
    const dob = new Date(dobStr);
    const refDate = referenceDateStr ? new Date(referenceDateStr) : new Date();
    const diffMs = Math.max(0, refDate - dob);
    const days = diffMs / (1000 * 60 * 60 * 24);
    const chronoMonths = +(days / 30.4375).toFixed(2);

    const isPreterm = Number(gestationalWeeks) > 0 && Number(gestationalWeeks) < 37;
    let correctedMonths = chronoMonths;
    let correctionApplied = false;

    if (isPreterm && chronoMonths < 24) {
      const weeksPremature = 40 - Number(gestationalWeeks);
      const monthsPremature = (weeksPremature * 7) / 30.4375;
      correctedMonths = +Math.max(0, chronoMonths - monthsPremature).toFixed(2);
      correctionApplied = true;
    }

    return {
      chronoMonths,
      correctedMonths,
      effectiveAgeMonths: correctionApplied ? correctedMonths : chronoMonths,
      isPreterm,
      correctionApplied
    };
  },

  // 2. HARDCODED DANGER SIGNS (Bypasses AI -> Immediate Red Banner)
  evaluateDangerSigns(selectedDangerIds = [], chronoMonths = 0) {
    const triggered = [];
    for (const id of selectedDangerIds) {
      const sign = APP_DATA.dangerSigns.find(d => d.id === id);
      if (sign) {
        if (sign.id === "fever_under_3m" && chronoMonths >= 3) {
          triggered.push("Fever reported (monitor closely; urgent if ≥ 38.5°C, lethargic, or dehydrated).");
        } else {
          triggered.push(sign.label);
        }
      }
    }
    return triggered;
  },

  // 3. HARDCODED DEVELOPMENTAL RED FLAGS (Never AI)
  evaluateMilestones(effectiveAgeMonths, achievedIds = [], regressionReported = false, previousAchievedIds = []) {
    const redFlags = [];
    const achievedSet = new Set(achievedIds);

    // Rule A: Any loss of previously gained skill at any age
    const lostSkills = previousAchievedIds.filter(id => !achievedSet.has(id));
    if (regressionReported || lostSkills.length > 0) {
      const lostNames = lostSkills
        .map(id => APP_DATA.milestones.find(m => m.id === id)?.title || id)
        .join(", ");
      redFlags.push({
        type: "REGRESSION",
        message: `Loss of previously gained skill detected${lostNames ? ` (${lostNames})` : ""}. Consider consulting your pediatrician.`
      });
    }

    // Rule B: Immediate flags & > 2 months delay past expected range
    for (const m of APP_DATA.milestones) {
      if (achievedSet.has(m.id)) continue;

      if (m.immediateFlagText && effectiveAgeMonths >= m.upperLimitMonths) {
        redFlags.push({
          type: "IMMEDIATE_CUTOFF",
          domain: m.domain,
          message: `${m.immediateFlagText} (Expected: ${m.expectedRange[0]}–${m.expectedRange[1]} months). Consider consulting your pediatrician.`
        });
      } else if (effectiveAgeMonths > m.expectedRange[1] + 2) {
        redFlags.push({
          type: "DELAY_GT_2M",
          domain: m.domain,
          message: `Delayed milestone (> 2 months past expected range): "${m.title}" (Expected: ${m.expectedRange[0]}–${m.expectedRange[1]} months). Consider consulting your pediatrician.`
        });
      }
    }

    return redFlags;
  },

  // 4. WHO LMS Z-SCORE INTERPOLATION & CALCULATION
  _interpolateLMS(tableObj, xVal) {
    const keys = Object.keys(tableObj).map(Number).sort((a, b) => a - b);
    if (xVal <= keys[0]) return tableObj[keys[0]];
    if (xVal >= keys[keys.length - 1]) return tableObj[keys[keys.length - 1]];

    for (let i = 0; i < keys.length - 1; i++) {
      const k1 = keys[i];
      const k2 = keys[i + 1];
      if (xVal >= k1 && xVal <= k2) {
        if (xVal === k1) return tableObj[k1];
        const ratio = (xVal - k1) / (k2 - k1);
        const [L1, M1, S1] = tableObj[k1];
        const [L2, M2, S2] = tableObj[k2];
        return [
          L1 + ratio * (L2 - L1),
          M1 + ratio * (M2 - M1),
          S1 + ratio * (S2 - S1)
        ];
      }
    }
    return tableObj[keys[0]];
  },

  computeZScore(value, [L, M, S]) {
    if (!value || value <= 0 || !M || !S) return null;
    const z = Math.abs(L) < 1e-6
      ? Math.log(value / M) / S
      : (Math.pow(value / M, L) - 1) / (L * S);
    return +z.toFixed(2);
  },

  zToApproxPercentile(z) {
    if (z === null) return null;
    // Standard normal CDF approximation
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.3989423 * Math.exp((-z * z) / 2);
    let prob = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    if (z > 0) prob = 1 - prob;
    return +(prob * 100).toFixed(1);
  },

  evaluateGrowth({ sex, effectiveAgeMonths, weightKg, lengthCm, headCircCm, previousLogs = [] }) {
    const genderKey = sex === "female" ? "female" : "male";
    const flags = [];
    const results = {};

    // Weight-for-Age (0–60m)
    if (weightKg && effectiveAgeMonths <= 60) {
      const lms = this._interpolateLMS(APP_DATA.whoLMS.weightForAge[genderKey], effectiveAgeMonths);
      const z = this.computeZScore(Number(weightKg), lms);
      results.weightForAge = { z, percentile: this.zToApproxPercentile(z) };
    }

    // Length-for-Age (0–60m)
    if (lengthCm && effectiveAgeMonths <= 60) {
      const lms = this._interpolateLMS(APP_DATA.whoLMS.lengthForAge[genderKey], effectiveAgeMonths);
      const z = this.computeZScore(Number(lengthCm), lms);
      results.lengthForAge = { z, percentile: this.zToApproxPercentile(z) };
    }

    // Head-Circumference-for-Age (0–24m)
    if (headCircCm && effectiveAgeMonths <= 24) {
      const lms = this._interpolateLMS(APP_DATA.whoLMS.headCircForAge[genderKey], effectiveAgeMonths);
      const z = this.computeZScore(Number(headCircCm), lms);
      results.headCircForAge = { z, percentile: this.zToApproxPercentile(z) };
    }

    // Weight-for-Length (45–110 cm)
    if (weightKg && lengthCm && lengthCm >= 45 && lengthCm <= 110) {
      const lms = this._interpolateLMS(APP_DATA.whoLMS.weightForLength[genderKey], Number(lengthCm));
      const z = this.computeZScore(Number(weightKg), lms);
      results.weightForLength = { z, percentile: this.zToApproxPercentile(z) };
    }

    // Flag z < -2 or z > +2
    const labelMap = {
      weightForAge: "Weight-for-Age",
      lengthForAge: "Length/Height-for-Age",
      headCircForAge: "Head Circumference-for-Age",
      weightForLength: "Weight-for-Length"
    };

    for (const [metric, data] of Object.entries(results)) {
      if (data.z === null) continue;
      if (data.z < -2) {
        flags.push(`${labelMap[metric]} z-score is ${data.z} (< -2 SD). Consider consulting your pediatrician.`);
      } else if (data.z > 2) {
        flags.push(`${labelMap[metric]} z-score is +${data.z} (> +2 SD). Consider consulting your pediatrician.`);
      }

      // Check crossing two major percentile lines vs earliest/previous log (~1.34 SD shift)
      if (previousLogs.length > 0) {
        const lastWithMetric = [...previousLogs].reverse().find(l => l.growth?.results?.[metric]?.z != null);
        if (lastWithMetric) {
          const prevZ = lastWithMetric.growth.results[metric].z;
          const deltaZ = +(data.z - prevZ).toFixed(2);
          if (Math.abs(deltaZ) >= 1.34) {
            flags.push(`${labelMap[metric]} crossed two major percentile lines (z-score shifted from ${prevZ} to ${data.z}). Consider consulting your pediatrician.`);
          }
        }
      }
    }

    return {
      source: APP_DATA.whoLMS.source,
      version: APP_DATA.whoLMS.version,
      results,
      flags
    };
  },

  // 5. IAP-ACVIP VACCINE STATUS (Due / Overdue / Upcoming / Completed)
  evaluateVaccines(chronoMonths, completedVaccineGroupIds = []) {
    const doneSet = new Set(completedVaccineGroupIds);
    return APP_DATA.immunization.routine.map(group => {
      let status = "upcoming";
      if (doneSet.has(group.id)) {
        status = "completed";
      } else if (chronoMonths > group.maxMonths) {
        status = "overdue";
      } else if (chronoMonths >= group.minMonths && chronoMonths <= group.maxMonths) {
        status = "due";
      }
      return { ...group, status };
    });
  },

  // 6. NEXT 2027 SWARNAPRASHAN PUSHYA NAKSHATRA DATE
  getNextSwarnaprashan2027(refDateStr = null) {
    const today = refDateStr ? new Date(refDateStr) : new Date();
    const todayISO = today.toISOString().split("T")[0];
    const upcoming = APP_DATA.swarnaprashan.dates2027.find(d => d.date >= todayISO);
    return upcoming || APP_DATA.swarnaprashan.dates2027[0];
  },

  // 7. OFFLINE RULE-BASED NUTRITION & PROGRESS FALLBACK
  generateOfflineGuidance({ effectiveAgeMonths, region, dietType, allergies, growth, redFlags, previousLogs }) {
    const lines = [];

    // Strict Feeding Rules
    if (effectiveAgeMonths < 6) {
      lines.push(`• ${APP_DATA.feedingSafety.zeroToSix}`);
      lines.push("• Maternal Nutrition (Ayurvedic Dinacharya): Warm, freshly cooked home meals with moong dal, cumin (jeera), fenugreek (methi), and adequate hydration support lactation.");
    } else if (effectiveAgeMonths < 12) {
      APP_DATA.feedingSafety.sixToTwelveRules.forEach(r => lines.push(`• ${r}`));
      lines.push(`• Regional Complementary Ideas (${region} | ${dietType}):`);
      if (dietType === "veg") {
        lines.push("  - Mashed moong dal khichdi with a drop of homemade ghee, ragi (nachni) porridge, mashed banana, steamed mashed pumpkin/carrot, or soft idli mashed in dal water.");
      } else if (dietType === "non-veg") {
        lines.push("  - Well-cooked, finely mashed egg yolk (after 7–8m), soft boneless fish mash, or strained chicken/bone broth mixed into soft rice/dal khichdi (no added salt).");
      } else {
        lines.push("  - Mashed moong dal khichdi, ragi porridge, and well-cooked mashed egg yolk or soft dal-rice blends without added salt or sugar.");
      }
    } else {
      lines.push("• Toddler/Child Diet (12+ Months): Transition to 3 balanced family meals + 2 healthy snacks. Whole boiled cow's milk can now be offered as a drink alongside iron-rich foods.");
      if (dietType === "veg") {
        lines.push(`  - Regional (${region}): Soft phulka/bhakri soaked in dal, vegetable khichdi, curd/paneer, soaked & finely ground nut powder (avoid whole nuts due to choking risk), and seasonal fruits.`);
      } else {
        lines.push(`  - Regional (${region}): Soft scrambled/boiled eggs, tender shredded chicken or boneless fish curry (mild, low spice), dal-rice, curd, and seasonal fruits.`);
      }
      lines.push(`• ${APP_DATA.feedingSafety.ayurvedicMilkTraditionNote}`);
    }

    if (allergies && allergies.trim()) {
      lines.push(`• Allergy Alert: Strictly avoid reported triggers (${allergies.trim()}). Introduce any new food one at a time over 3 days.`);
    }

    // Progress Delta vs Previous Entry
    if (previousLogs && previousLogs.length > 0) {
      const prev = previousLogs[previousLogs.length - 1];
      const wDiff = (growth.results.weightForAge && prev.weightKg)
        ? (Number(growth.currentWeightKg) - Number(prev.weightKg)).toFixed(2)
        : null;
      lines.push(`• Progress Since Last Entry (${prev.entryDate}): ${wDiff !== null ? `Weight change: ${wDiff >= 0 ? "+" : ""}${wDiff} kg.` : "Logged successfully."} ${redFlags.length === 0 ? "Milestones are tracking within expected ranges." : "Review flagged items with your pediatrician."}`);
    } else {
      lines.push("• Baseline Entry Saved: Future check-ins will automatically compare weight, length, head circumference, and newly unlocked milestones against today's baseline.");
    }

    return lines.join("\n");
  },

  // 8. .ICS CALENDAR FILE GENERATOR (For Vaccine & Milestone Reminders)
  buildICSFile(dobStr, childLabel = "Child") {
    const dob = new Date(dobStr);
    const events = [];

    const formatICSDate = (dateObj) => {
      const y = dateObj.getFullYear();
      const m = String(dateObj.getMonth() + 1).padStart(2, "0");
      const d = String(dateObj.getDate()).padStart(2, "0");
      return `${y}${m}${d}`;
    };

    APP_DATA.immunization.routine.forEach(group => {
      if (group.minMonths === 0) return;
      const due = new Date(dob.getTime() + group.minMonths * 30.4375 * 24 * 60 * 60 * 1000);
      if (due >= new Date()) {
        const dt = formatICSDate(due);
        events.push([
          "BEGIN:VEVENT",
          `UID:vac-${group.id}-${dt}@shishuvikas`,
          `DTSTAMP:${dt}T090000Z`,
          `DTSTART;VALUE=DATE:${dt}`,
          `SUMMARY:${childLabel} - IAP Vaccine Due (${group.ageLabel}): ${group.vaccines.join(", ")}`,
          `DESCRIPTION:Verify with your pediatrician or official IAP PDF. Educational tool, not medical advice.`,
          "END:VEVENT"
        ].join("\r\n"));
      }
    });

    return [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//ShishuVikas//Child Development Tracker//EN",
      ...events,
      "END:VCALENDAR"
    ].join("\r\n");
  }
};