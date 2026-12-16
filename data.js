// data.js
// Complete Clinical & Cultural Reference Database for Child Development Milestone Tracker (2027 Edition)

const APP_DATA = {
  metadata: {
    appName: "ShishuVikas — Child Development & Wellness Tracker",
    disclaimer: "Educational tool, not medical advice.",
    lastReviewedBy: "Pending Pediatrician Sign-Off (Update Name & Reg. No. here)",
    lastReviewedDate: "2026-12-15",
    privacyStandard: "Compliant with Digital Personal Data Protection (DPDP) Act, 2023 (India)"
  },

  // 1. MULTI-LANGUAGE TRANSLATION OBJECT (EN / HI / MR — Updated for 2027)
  i18n: {
    en: {
      disclaimer: "Educational tool, not medical advice.",
      consentTitle: "Parent / Guardian Data Consent (DPDP Act 2023)",
      consentBody: "Your child's growth, vaccine, and milestone entries are stored locally on this device by default. No ads, no tracking, and no behavioral profiling are used. If you enable cloud sync or AI nutrition tips, only anonymized age (in months), sex, region, and diet preference are processed—never your child's name or date of birth.",
      consentAgree: "I am the Parent/Guardian & I Consent",
      deleteAllBtn: "Delete All My Data (Local & Cloud)",
      dangerHeader: "SEEK MEDICAL CARE IMMEDIATELY",
      dangerSub: "One or more urgent danger signs were selected. Do not wait or rely on home remedies.",
      redFlagHeader: "Consider Consulting Your Pediatrician",
      swarnaprashanWarning: "Consult your pediatrician first. Unregulated gold/herbal preparations can contain heavy metals.",
      swarnaprashanNote: "Cultural/traditional practice only, not a medical treatment. Dates listed are for 2027 only (IST)—verify with a local panchang.",
      vaccineVerifyNote: "Verify with your pediatrician or the official IAP PDF.",
      milkTradNote: "Traditional practice note (not a medical recommendation): Classical Ayurveda mentions diluting cow's milk with boiled water when introducing dairy after infancy. Per IAP/WHO guidelines, avoid cow's milk as a main drink before 12 months."
    },
    hi: {
      disclaimer: "यह केवल एक शैक्षिक उपकरण है, चिकित्सीय सलाह नहीं।",
      consentTitle: "माता-पिता / अभिभावक डेटा सहमति (DPDP अधिनियम 2023)",
      consentBody: "आपके बच्चे का विकास, टीकाकरण और माइलस्टोन डेटा डिफ़ॉल्ट रूप से इसी डिवाइस पर सुरक्षित रहता है। कोई विज्ञापन या ट्रैकिंग नहीं है। AI सुझावों के लिए केवल बच्चे की आयु (महीनों में), लिंग, क्षेत्र और आहार का प्रकार भेजा जाता है—नाम या जन्मतिथि कभी नहीं भेजी जाती।",
      consentAgree: "मैं माता-पिता/अभिभावक हूँ और सहमति देता/देती हूँ",
      deleteAllBtn: "मेरा सारा डेटा हटाएं (डिवाइस और क्लाउड)",
      dangerHeader: "तुरंत चिकित्सा सहायता लें (SEEK MEDICAL CARE IMMEDIATELY)",
      dangerSub: "एक या अधिक गंभीर खतरे के लक्षण चुने गए हैं। प्रतीक्षा न करें, तुरंत डॉक्टर से मिलें।",
      redFlagHeader: "अपने बाल रोग विशेषज्ञ (Pediatrician) से परामर्श करने पर विचार करें",
      swarnaprashanWarning: "पहले अपने बाल रोग विशेषज्ञ से सलाह लें। अनियंत्रित स्वर्ण/हर्बल उत्पादों में भारी धातु (heavy metals) हो सकते हैं।",
      swarnaprashanNote: "यह केवल एक पारंपरिक/सांस्कृतिक प्रथा है, चिकित्सीय उपचार नहीं। दी गई तिथियां केवल 2027 (IST) के लिए हैं—स्थानीय पंचांग से पुष्टि करें।",
      vaccineVerifyNote: "अपने बाल रोग विशेषज्ञ या आधिकारिक IAP PDF से पुष्टि करें।",
      milkTradNote: "पारंपारिक प्रथा नोट (चिकित्सीय सलाह नहीं): आयुर्वेद में शिशु अवस्था के बाद गाय के दूध में उबला पानी मिलाकर देने का उल्लेख है। IAP/WHO के अनुसार 12 महीने से पहले गाय का दूध मुख्य पेय के रूप में न दें।"
    },
    mr: {
      disclaimer: "हे केवळ शैक्षणिक साधन आहे, वैद्यकीय सल्ला नाही.",
      consentTitle: "पालक डेटा संमती (DPDP कायदा २०२३)",
      consentBody: "तुमच्या बाळाची वाढ, लसीकरण आणि टप्प्यांची माहिती या डिव्हाइसवरच सुरक्षित राहते. कोणतीही जाहिरात किंवा ट्रॅकिंग नाही. AI आहार सल्ल्यासाठी केवळ बाळाचे वय (महिन्यांत), लिंग, विभाग आणि आहाराचा प्रकार वापरला जातो—नाव किंवा जन्मतारीख कधीही पाठवली जात नाही.",
      consentAgree: "मी पालक आहे आणि माझी संमती आहे",
      deleteAllBtn: "माझा सर्व डेटा कायमचा हटवा (डिव्हाइस आणि क्लाउड)",
      dangerHeader: "तात्काळ वैद्यकीय मदत घ्या (SEEK MEDICAL CARE IMMEDIATELY)",
      dangerSub: "धोक्याची लक्षणे आढळली आहेत. घरगुती उपाय न करता ताबडतोब डॉक्टरांकडे जा.",
      redFlagHeader: "तुमच्या बालरोगतज्ञांचा (Pediatrician) सल्ला घेण्याचा विचार करा",
      swarnaprashanWarning: "प्रथम तुमच्या बालरोगतज्ञांचा सल्ला घ्या. अनियंत्रित सुवर्ण/औषधी मिश्रणांमध्ये जड धातू (heavy metals) असू शकतात.",
      swarnaprashanNote: "ही केवळ सांस्कृतिक/पारंपारिक प्रथा आहे, वैद्यकीय उपचार नाही. या तारखा फक्त २०२७ (IST) साठी आहेत—स्थानिक पंचांगाशी खात्री करा.",
      vaccineVerifyNote: "तुमच्या बालरोगतज्ञांशी किंवा अधिकृत IAP PDF शी खात्री करा.",
      milkTradNote: "पारंपारिक माहिती (वैद्यकीय सल्ला नाही): आयुर्वेदात गायीचे दूध पाण्यात मिसळून पातळ करण्याची पारंपारिक पद्धत सांगितली आहे. IAP/WHO मार्गदर्शक तत्त्वांनुसार १२ महिन्यांपूर्वी गायीचे दूध मुख्य पेय म्हणून देऊ नये."
    }
  },

  // 2. HARDCODED DANGER SIGNS (Bypass AI -> Immediate Red Banner)
  dangerSigns: [
    { id: "fever_under_3m", label: "Fever in a baby under 3 months (≥ 38°C / 100.4°F)", ageMaxMonths: 3 },
    { id: "poor_feeding", label: "Poor feeding or refusing feeds completely", ageMaxMonths: 216 },
    { id: "persistent_vomiting_blood", label: "Persistent vomiting, or blood in stool", ageMaxMonths: 216 },
    { id: "fewer_wet_diapers", label: "Fewer wet diapers than usual / signs of dehydration", ageMaxMonths: 60 },
    { id: "breathing_difficulty", label: "Breathing difficulty, fast breathing, or chest indrawing", ageMaxMonths: 216 },
    { id: "drowsiness_limpness", label: "Unusual drowsiness, lethargy, or limpness", ageMaxMonths: 216 },
    { id: "seizure", label: "Seizure / convulsions / abnormal jerky movements", ageMaxMonths: 216 }
  ],

  // 3. DEVELOPMENTAL MILESTONES (Tables 1.14 - 1.17, Age Ranges + Immediate Red Flag Cutoffs)
  milestonesSource: "Screening & Parent App Checklist (Tables 1.14–1.17, Birth to 36 Months)",
  milestones: [
    // Gross Motor (Table 1.14)
    { id: "gm_neck", domain: "Gross Motor", title: "Neck holding", expectedRange: [2, 4], upperLimitMonths: 5, immediateFlagText: "No head holding by 5 months" },
    { id: "gm_sit_supp", domain: "Gross Motor", title: "Sitting with support", expectedRange: [4, 6], upperLimitMonths: 8 },
    { id: "gm_sit_ind", domain: "Gross Motor", title: "Sitting without support", expectedRange: [7, 9], upperLimitMonths: 10, immediateFlagText: "Not sitting without support by 10 months" },
    { id: "gm_stand_supp", domain: "Gross Motor", title: "Standing with support", expectedRange: [8, 10], upperLimitMonths: 12 },
    { id: "gm_walk_supp", domain: "Gross Motor", title: "Walking with support", expectedRange: [9, 11], upperLimitMonths: 13 },
    { id: "gm_crawl", domain: "Gross Motor", title: "Crawling (Creeping)", expectedRange: [9, 11], upperLimitMonths: 13 },
    { id: "gm_stand_ind", domain: "Gross Motor", title: "Standing without support", expectedRange: [11, 13], upperLimitMonths: 15 },
    { id: "gm_walk_ind", domain: "Gross Motor", title: "Walking without support", expectedRange: [12, 15], upperLimitMonths: 18, immediateFlagText: "Not walking without support by 18 months" },
    { id: "gm_run", domain: "Gross Motor", title: "Running", expectedRange: [16, 20], upperLimitMonths: 22 },
    { id: "gm_stairs", domain: "Gross Motor", title: "Walking upstairs", expectedRange: [22, 26], upperLimitMonths: 28 },
    { id: "gm_tricycle", domain: "Gross Motor", title: "Riding tricycle", expectedRange: [33, 38], upperLimitMonths: 40 },

    // Fine Motor (Table 1.15)
    { id: "fm_rattle", domain: "Fine Motor", title: "Grasps a rattle / rings when placed in hand", expectedRange: [3, 4], upperLimitMonths: 6 },
    { id: "fm_reach_both", domain: "Fine Motor", title: "Reaches out & holds object with both hands", expectedRange: [4, 6], upperLimitMonths: 8 },
    { id: "fm_bidextrous", domain: "Fine Motor", title: "Intentional reaching with bidextrous grasp", expectedRange: [4, 6], upperLimitMonths: 8 },
    { id: "fm_crude_palm", domain: "Fine Motor", title: "Holding objects with crude grasp from palm", expectedRange: [6, 7], upperLimitMonths: 9 },
    { id: "fm_palmar", domain: "Fine Motor", title: "Palmar grasp", expectedRange: [6, 8], upperLimitMonths: 10 },
    { id: "fm_pincer", domain: "Fine Motor", title: "Pincer grasp: pellet between index & thumb", expectedRange: [8, 10], upperLimitMonths: 12, immediateFlagText: "No pincer grasp by 12 months" },

    // Language (Table 1.16)
    { id: "lg_sound", domain: "Language", title: "Turns head to sound", expectedRange: [1, 2], upperLimitMonths: 4 },
    { id: "lg_cooing", domain: "Language", title: "Cooing", expectedRange: [2, 4], upperLimitMonths: 6 },
    { id: "lg_mono", domain: "Language", title: "Monosyllables - 'ma', 'ba'", expectedRange: [5, 7], upperLimitMonths: 9 },
    { id: "lg_bi", domain: "Language", title: "Bisyllables / babbling - 'mama', 'baba'", expectedRange: [8, 10], upperLimitMonths: 12, immediateFlagText: "No babbling by 12 months" },
    { id: "lg_two_words", domain: "Language", title: "Single words / Two words with meaning", expectedRange: [11, 14], upperLimitMonths: 16, immediateFlagText: "No single words by 16 months" },
    { id: "lg_ten_words", domain: "Language", title: "Ten words with meaning", expectedRange: [16, 20], upperLimitMonths: 22 },
    { id: "lg_sentence", domain: "Language", title: "Two-word phrases / Simple sentence", expectedRange: [21, 24], upperLimitMonths: 24, immediateFlagText: "No two-word phrases by 24 months" },
    { id: "lg_story", domain: "Language", title: "Telling a story", expectedRange: [32, 36], upperLimitMonths: 38 },

    // Personal-Social (Table 1.17)
    { id: "ps_smile", domain: "Personal-Social", title: "Social smile", expectedRange: [1, 2], upperLimitMonths: 3, immediateFlagText: "No social smile by 3 months" },
    { id: "ps_mother", domain: "Personal-Social", title: "Recognizing mother", expectedRange: [2, 4], upperLimitMonths: 6 },
    { id: "ps_mirror", domain: "Personal-Social", title: "Smiles at mirror image", expectedRange: [5, 7], upperLimitMonths: 9 },
    { id: "ps_bye", domain: "Personal-Social", title: "Waves 'bye-bye'", expectedRange: [8, 10], upperLimitMonths: 12 },
    { id: "ps_ball", domain: "Personal-Social", title: "Plays a simple ball game", expectedRange: [11, 13], upperLimitMonths: 15 },
    { id: "ps_gender", domain: "Personal-Social", title: "Knows gender", expectedRange: [32, 36], upperLimitMonths: 38 }
  ],

  // 4. OFFICIAL IAP-ACVIP IMMUNIZATION SCHEDULE (2025 Recommendations, Published 2026)
  immunization: {
    source: "IAP–ACVIP Routine Immunization Schedule 2025 (Published in Indian Pediatrics, 2026)",
    year: 2026,
    version: "IAP-ACVIP-2025.1",
    verifyNote: "Verify with your pediatrician or the official IAP PDF.",
    routine: [
      { id: "vac_birth", ageLabel: "At Birth", minMonths: 0, maxMonths: 0.5, vaccines: ["BCG", "OPV-0", "Hepatitis B-1"] },
      { id: "vac_6w", ageLabel: "6 Weeks", minMonths: 1.4, maxMonths: 2.0, vaccines: ["DTwP/DTaP-1", "IPV-1", "Hib-1", "Hepatitis B-2", "Rotavirus-1", "PCV-1"] },
      { id: "vac_10w", ageLabel: "10 Weeks", minMonths: 2.3, maxMonths: 3.0, vaccines: ["DTwP/DTaP-2", "IPV-2", "Hib-2", "Hepatitis B-3", "Rotavirus-2", "PCV-2"] },
      { id: "vac_14w", ageLabel: "14 Weeks", minMonths: 3.2, maxMonths: 4.0, vaccines: ["DTwP/DTaP-3", "IPV-3", "Hib-3", "Hepatitis B-4", "Rotavirus-3", "PCV-3"] },
      { id: "vac_6m", ageLabel: "6 Months", minMonths: 6, maxMonths: 6.9, vaccines: ["Influenza-1"] },
      { id: "vac_7m", ageLabel: "7 Months", minMonths: 7, maxMonths: 7.9, vaccines: ["Influenza-2"] },
      { id: "vac_6_9m", ageLabel: "6–9 Months", minMonths: 6, maxMonths: 9, vaccines: ["Typhoid Conjugate Vaccine (TCV)"] },
      { id: "vac_9m", ageLabel: "9 Months", minMonths: 9, maxMonths: 10, vaccines: ["MMR-1"] },
      { id: "vac_12m", ageLabel: "12 Months", minMonths: 12, maxMonths: 13, vaccines: ["Hepatitis A-1"] },
      { id: "vac_15m", ageLabel: "15 Months", minMonths: 15, maxMonths: 16, vaccines: ["MMR-2", "Varicella-1", "PCV Booster"] },
      { id: "vac_16_18m", ageLabel: "16–18 Months", minMonths: 16, maxMonths: 18, vaccines: ["DTwP/DTaP Booster-1", "Hib Booster-1", "IPV Booster-1"] },
      { id: "vac_18_19m", ageLabel: "18–19 Months", minMonths: 18, maxMonths: 19.5, vaccines: ["Hepatitis A-2 (Inactivated)", "Varicella-2"] },
      { id: "vac_4_6y", ageLabel: "4–6 Years", minMonths: 48, maxMonths: 72, vaccines: ["DTwP/DTaP Booster-2", "IPV Booster-2", "MMR-3"] },
      { id: "vac_9_15y", ageLabel: "9–15 Years", minMonths: 108, maxMonths: 180, vaccines: ["HPV Vaccination"] },
      { id: "vac_10y", ageLabel: "10 Years", minMonths: 120, maxMonths: 132, vaccines: ["Tdap"] },
      { id: "vac_16_18y", ageLabel: "16–18 Years", minMonths: 192, maxMonths: 216, vaccines: ["Td / Tdap"] }
    ],
    optionalAndRegional: [
      { id: "opt_je", vaccine: "Japanese Encephalitis (JE-1 & JE-2)", minMonths: 9, note: "Recommended in endemic districts (UP, Bihar, Assam, West Bengal, parts of Maharashtra/South India) per national/IAP guidance." },
      { id: "opt_meningo", vaccine: "Meningococcal Conjugate Vaccine", minMonths: 9, note: "Optional / recommended for high-risk children or travelers; discuss with pediatrician." },
      { id: "opt_cholera", vaccine: "Oral Cholera Vaccine", minMonths: 12, note: "Optional / recommended in endemic or outbreak-prone regions." },
      { id: "opt_rabies", vaccine: "Anti-Rabies Vaccine (Pre/Post Exposure)", minMonths: 0, note: "Mandatory post-exposure after any animal bite/scratch; pre-exposure optional in high-risk areas." }
    ]
  },

  // 5. SWARNAPRASHAN PUSHYA NAKSHATRA CALENDAR (Updated for 2027 IST)
  swarnaprashan: {
    yearLabel: "Dates for 2027 only (IST), verify with a local panchang.",
    pediatricWarning: "Consult your pediatrician first. Unregulated gold/herbal preparations can contain heavy metals.",
    culturalDisclaimer: "Cultural/traditional practice only, not a medical treatment. No dosing or preparation instructions are provided.",
    dates2027: [
      { date: "2027-01-23", display: "23 January 2027 (Saturday)", windowIST: "22 Jan 10:24 AM – 23 Jan 07:31 AM", yoga: null },
      { date: "2027-02-19", display: "19 February 2027 (Friday)", windowIST: "18 Feb 09:05 PM – 19 Feb 06:35 PM", yoga: null },
      { date: "2027-03-18", display: "18 March 2027 (Thursday)", windowIST: "18 Mar 05:07 AM – 19 Mar 03:21 AM", yoga: "Guru Pushya Yoga" },
      { date: "2027-04-15", display: "15 April 2027 (Thursday)", windowIST: "14 Apr 10:52 AM – 15 Apr 09:33 AM", yoga: "Guru Pushya Yoga (till 9:33 AM)" },
      { date: "2027-05-12", display: "12 May 2027 (Wednesday)", windowIST: "11 May 04:25 PM – 12 May 02:55 PM", yoga: null },
      { date: "2027-06-08", display: "8 June 2027 (Tuesday)", windowIST: "07 Jun 11:45 PM – 08 Jun 09:36 PM", yoga: null },
      { date: "2027-07-06", display: "6 July 2027 (Tuesday)", windowIST: "05 Jul 09:19 AM – 06 Jul 06:33 AM", yoga: null },
      { date: "2027-08-02", display: "2 August 2027 (Monday)", windowIST: "01 Aug 08:04 PM – 02 Aug 05:09 PM", yoga: null },
      { date: "2027-08-29", display: "29 August 2027 (Sunday)", windowIST: "29 Aug 06:17 AM – 30 Aug 03:44 AM", yoga: "Ravi Pushya Yoga" },
      { date: "2027-09-26", display: "26 September 2027 (Sunday)", windowIST: "25 Sep 02:27 PM – 26 Sep 12:37 PM", yoga: "Ravi Pushya Yoga (till 12:37 PM)" },
      { date: "2027-10-23", display: "23 October 2027 (Saturday)", windowIST: "22 Oct 08:24 PM – 23 Oct 07:07 PM", yoga: null },
      { date: "2027-11-19", display: "19 November 2027 (Friday)", windowIST: "19 Nov 01:51 AM – 20 Nov 12:27 AM", yoga: null },
      { date: "2027-12-16", display: "16–17 December 2027 (Thu–Fri)", windowIST: "16 Dec 09:12 AM – 17 Dec 07:07 AM", yoga: "Guru Pushya Yoga (16 Dec)" }
    ]
  },

  // 6. STRICT INFANT FEEDING RULES (Hardcoded Guardrails)
  feedingSafety: {
    zeroToSix: "Mandatory Exclusive Breastfeeding (0–6 months): Give only breast milk. All solid foods, water, honey, animal milk, and herbal drops are locked until 6 completed months.",
    sixToTwelveRules: [
      "Continue frequent breastfeeding alongside mashed, home-cooked complementary foods.",
      "NO cow's milk or buffalo milk as a main drink before 12 months (small amounts used in cooking/porridge are acceptable per IAP/WHO).",
      "NO honey before 12 months (risk of infant botulism).",
      "NO added salt or added sugar before 12 months.",
      "CHOKING HAZARD WARNING: Never give whole nuts, whole grapes, raw carrot/apple chunks, popcorn, or hard seeds. Always mash, grate, or cook until soft."
    ],
    ayurvedicMilkTraditionNote: "Traditional practice, not a medical recommendation: Classical Ayurveda describes diluting cow's milk with boiled water (1:1) when introducing dairy after infancy. Per IAP/WHO guidelines, do not use cow's milk as a primary drink before 12 months."
  },

  // 7. WHO 2006 CHILD GROWTH STANDARDS (LMS Reference Points for Z-Score Calculation)
  // Source: WHO Multicentre Growth Reference Study Group (2006), Version 1.0
  // Format per ageMonths: [L, M, S]
  whoLMS: {
    source: "WHO Child Growth Standards (2006) — 0 to 60 Months",
    version: "WHO-MGRS-2006-v1",
    weightForAge: {
      male: {
        0: [0.3487, 3.3464, 0.14602],
        1: [0.2297, 4.4709, 0.13395],
        2: [0.1970, 5.5675, 0.12385],
        3: [0.1738, 6.3762, 0.11727],
        6: [0.1395, 7.9340, 0.10958],
        9: [0.1156, 8.9022, 0.10668],
        12: [0.0968, 9.6479, 0.10560],
        18: [0.0662, 10.9422, 0.10562],
        24: [0.0416, 12.1515, 0.10675],
        36: [0.0020, 14.3429, 0.11022],
        48: [-0.0306, 16.3489, 0.11457],
        60: [-0.0587, 18.3366, 0.11941]
      },
      female: {
        0: [0.3809, 3.2322, 0.14171],
        1: [0.1714, 4.1873, 0.13724],
        2: [0.0962, 5.1282, 0.13000],
        3: [0.0402, 5.8458, 0.12619],
        6: [-0.0756, 7.2970, 0.12204],
        9: [-0.1512, 8.2254, 0.12062],
        12: [-0.2065, 8.9481, 0.11986],
        18: [-0.2856, 10.2269, 0.11906],
        24: [-0.3435, 11.4775, 0.11902],
        36: [-0.4270, 13.8503, 0.12082],
        48: [-0.4832, 16.0697, 0.12437],
        60: [-0.5236, 18.2193, 0.12900]
      }
    },
    lengthForAge: {
      male: {
        0: [1, 49.8842, 0.03795],
        1: [1, 54.7244, 0.03557],
        2: [1, 58.4249, 0.03424],
        3: [1, 61.4292, 0.03328],
        6: [1, 67.6236, 0.03165],
        9: [1, 71.9687, 0.03117],
        12: [1, 75.7488, 0.03125],
        18: [1, 82.2587, 0.03235],
        24: [1, 87.8161, 0.03382],
        36: [1, 96.0835, 0.03692],
        48: [1, 103.3273, 0.03949],
        60: [1, 109.9638, 0.04145]
      },
      female: {
        0: [1, 49.1477, 0.03790],
        1: [1, 53.6872, 0.03640],
        2: [1, 57.0673, 0.03568],
        3: [1, 59.8029, 0.03520],
        6: [1, 65.7311, 0.03448],
        9: [1, 70.1435, 0.03448],
        12: [1, 74.0150, 0.03486],
        18: [1, 80.7079, 0.03603],
        24: [1, 86.4153, 0.03728],
        36: [1, 95.0515, 0.03946],
        48: [1, 102.7312, 0.04124],
        60: [1, 109.4233, 0.04274]
      }
    },
    headCircForAge: {
      male: {
        0: [1, 34.4618, 0.03686],
        1: [1, 37.2759, 0.03133],
        2: [1, 39.1285, 0.02997],
        3: [1, 40.5135, 0.02918],
        6: [1, 43.3306, 0.02787],
        9: [1, 44.9998, 0.02735],
        12: [1, 46.0689, 0.02719],
        18: [1, 47.4102, 0.02735],
        24: [1, 48.2738, 0.02773]
      },
      female: {
        0: [1, 33.8787, 0.03496],
        1: [1, 36.5463, 0.03094],
        2: [1, 38.2521, 0.02997],
        3: [1, 39.5328, 0.02938],
        6: [1, 42.1997, 0.02841],
        9: [1, 43.8099, 0.02798],
        12: [1, 44.8981, 0.02780],
        18: [1, 46.2719, 0.02776],
        24: [1, 47.1779, 0.02785]
      }
    },
    // Weight-for-Length (45 cm to 110 cm reference points)
    weightForLength: {
      male: {
        45: [0.3521, 2.4410, 0.09182],
        55: [0.2736, 4.4962, 0.08538],
        65: [0.1650, 7.1292, 0.08198],
        75: [0.0682, 9.5741, 0.08174],
        85: [-0.0152, 11.7376, 0.08253],
        95: [-0.0894, 13.9721, 0.08448],
        105: [-0.1566, 16.5902, 0.08759],
        110: [-0.1881, 18.0811, 0.08956]
      },
      female: {
        45: [0.3833, 2.4607, 0.09029],
        55: [0.2301, 4.4342, 0.08543],
        65: [0.0869, 6.9293, 0.08401],
        75: [-0.0332, 9.2473, 0.08434],
        85: [-0.1353, 11.3917, 0.08548],
        95: [-0.2248, 13.7191, 0.08749],
        105: [-0.3046, 16.4631, 0.09042],
        110: [-0.3415, 18.0402, 0.09225]
      }
    }
  }
};