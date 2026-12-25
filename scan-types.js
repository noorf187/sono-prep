// Scan types for the pre-scan card.
//
// Each scan type has:
//   about      - one line under the scan's name in the picker
//   prep       - what the patient should do before they arrive
//   record     - things to look for in the FHIR record for this scan
//                (Conditions, Procedures, Medications, Observations, age)
//   questions  - pre-scan questions the patient answers in advance.
//                "short" is the label used on the card.
//                Options always go: yes-type answers, then No / Never, then Not sure.
//                The sonographer still confirms them on the day.
//                A question with "details" shows a short follow-up box
//                when the answer is anything other than No / Never / None.
//   staff      - reminders for the sonographer (not shown as patient questions)
//
// The carotid list follows the patient history items in the Society for
// Vascular Ultrasound (SVU) carotid duplex performance guideline:
// current status, previous vascular surgery, current medications,
// cerebrovascular risk factors, symptoms, and earlier test results,
// plus blood pressure in both arms.

var SCAN_TYPES = {
  carotid: {
    label: "Carotid (neck arteries)",
    short: "Carotid",
    about: "Neck arteries",
    prep: [
      "No fasting or full bladder needed.",
      "Wear a top that leaves your neck free, and leave necklaces and earrings at home.",
      "Take your usual medications unless your doctor told you otherwise.",
      "You'll lie on your back with your head turned to each side for about 30 minutes."
    ],
    record: [
      { label: "Stroke or mini-stroke (TIA) history", type: "condition", match: /stroke|cerebrovascular|transient ischemic|\bTIA\b|cerebral infarct/i },
      { label: "Atrial fibrillation", type: "condition", match: /atrial fibrillation|atrial flutter/i },
      { label: "High blood pressure", type: "condition", match: /hypertension|hypertensive/i },
      { label: "High cholesterol", type: "condition", match: /hyperlipid|hypercholesterol|dyslipid/i },
      { label: "Diabetes", type: "condition", match: /diabetes/i },
      { label: "Heart or vessel disease", type: "condition", match: /coronary|myocardial infarction|heart failure|peripheral (vascular|arterial)|ischemic heart|angina|cardiac arrest/i },
      { label: "Earlier carotid or vascular surgery", type: "procedure", match: /carotid|endarterectomy|stent|angioplasty|bypass|aneurysm/i },
      { label: "Blood thinners or antiplatelets", type: "medication", match: /warfarin|coumadin|heparin|enoxaparin|apixaban|eliquis|rivaroxaban|xarelto|dabigatran|pradaxa|edoxaban|clopidogrel|plavix|prasugrel|ticagrelor|aspirin/i },
      { label: "Smoking status", type: "observation", code: "72166-2" },
      { label: "Age", type: "age" }
    ],
    questions: [
      { id: "reason", short: "Reason for scan", text: "Why are you having this scan?", kind: "choice",
        options: ["Check-up or screening", "I had symptoms", "Follow-up of an earlier scan", "Before or after surgery", "Not sure"] },
      { id: "symptoms", short: "Symptoms", text: "Have you had any of these? (pick all that apply)", kind: "multi",
        options: ["Weakness or numbness on one side (face, arm or leg)", "Trouble speaking or understanding speech",
          "Vision loss or blurring in one eye", "Dizziness or loss of balance", "Fainting", "None of these"] },
      { id: "side", short: "Symptom side", text: "If you had symptoms, which side of your body?", kind: "choice", options: ["Left", "Right", "Both", "Not sure"] },
      { id: "when", short: "Symptoms started", text: "When did the symptoms start?", kind: "date" },
      { id: "strokeHistory", short: "Stroke or TIA", text: "Have you ever had a stroke or mini-stroke (TIA)?", kind: "choice", options: ["Yes", "No", "Not sure"], details: "When was it, and which side was affected?" },
      { id: "carotidSurgery", short: "Neck artery surgery or stent", text: "Have you had surgery or a stent on your neck arteries?", kind: "choice", options: ["Left side", "Right side", "Both sides", "No", "Not sure"], details: "What was done, and when?" },
      { id: "neckOther", short: "Other neck surgery or radiation", text: "Any other neck surgery or radiation to the neck?", kind: "choice", options: ["Yes", "No", "Not sure"], details: "What was it, and when?" },
      { id: "smoking", short: "Smoking", text: "Do you smoke?", kind: "choice", options: ["Yes, now", "I used to", "Never"], details: "How much, or when did you quit?" },
      { id: "family", short: "Family history", text: "Has anyone in your family had a stroke or heart disease?", kind: "choice", options: ["Yes", "No", "Not sure"], details: "Who, and what happened?" },
      { id: "earlier", short: "Earlier neck scan", text: "Have you had a carotid ultrasound or neck scan before?", kind: "choice", options: ["Yes", "No", "Not sure"], details: "When and where? Do you know the result?" }
    ],
    staff: [
      "Take blood pressure in both arms (a big difference between arms can point to a narrowed artery).",
      "Confirm symptoms, side and timing with the patient even if they're in the record."
    ]
  },

  abdomen: {
    label: "Abdomen (liver, gallbladder, kidneys)",
    short: "Abdomen",
    about: "Liver, gallbladder, kidneys",
    prep: [
      "Don't eat or drink anything except small sips of water for 8 hours before the scan.",
      "Take your usual medications with a little water unless told otherwise.",
      "Wear clothes that let you uncover your belly easily."
    ],
    record: [
      { label: "Gallbladder removed", type: "procedure", match: /cholecystectomy|gallbladder/i },
      { label: "Liver, gallbladder or pancreas problems", type: "condition", match: /liver|hepat|cirrhosis|gallstone|cholelith|cholecyst|pancreat/i },
      { label: "Kidney problems", type: "condition", match: /kidney|renal|nephr/i },
      { label: "Earlier belly surgery", type: "procedure", match: /appendectomy|colectomy|hernia|laparotomy|laparoscop|gastr|bowel|splenectomy|nephrectomy|hepatectomy/i },
      { label: "Diabetes", type: "condition", match: /diabetes/i }
    ],
    questions: [
      { id: "fasted", short: "Last ate or drank", text: "When did you last eat or drink (other than water)?", kind: "text" },
      { id: "pain", short: "Pain", text: "Where is any pain? (pick all that apply)", kind: "multi",
        options: ["Upper right", "Upper middle", "Upper left", "Lower belly", "Back or side", "No pain"] },
      { id: "gallbladder", short: "Gallbladder removed", text: "Has your gallbladder been removed?", kind: "choice", options: ["Yes", "No", "Not sure"], details: "When was it removed?" },
      { id: "surgery", short: "Other belly surgery", text: "Any other surgery on your belly?", kind: "choice", options: ["Yes", "No", "Not sure"], details: "What surgery, and when?" },
      { id: "jaundice", short: "Yellow skin or eyes", text: "Have your skin or eyes looked yellow?", kind: "choice", options: ["Yes", "No", "Not sure"], details: "Since when?" }
    ],
    staff: ["Confirm fasting time. Food in the stomach can make the gallbladder hard to see."]
  },

  pelvis: {
    label: "Pelvis (uterus, ovaries, bladder)",
    short: "Pelvis",
    about: "Uterus, ovaries, bladder",
    prep: [
      "Drink about 1 litre (32 oz) of water, finishing 1 hour before your scan, and don't empty your bladder.",
      "You may also be offered an internal (transvaginal) scan. You can say yes or no."
    ],
    record: [
      { label: "Pregnancy-related records", type: "condition", match: /pregnan|gestation|prenatal|miscarriage/i },
      { label: "Uterus or ovary conditions", type: "condition", match: /ovar|uter|fibroid|leiomyoma|endometri|polycystic/i },
      { label: "Earlier pelvic surgery", type: "procedure", match: /hysterectomy|oophorectomy|cesarean|caesarean|tubal|myomectomy|salping/i },
      { label: "Birth control or IUD", type: "medication", match: /intrauterine|levonorgestrel|ethinyl|norethindrone|drospirenone|medroxyprogesterone/i }
    ],
    questions: [
      { id: "lmp", short: "Last period", text: "What was the first day of your last period?", kind: "date" },
      { id: "pregnant", short: "Could be pregnant", text: "Could you be pregnant?", kind: "choice", options: ["Yes", "No", "Not sure"], details: "How far along might you be?" },
      { id: "iud", short: "IUD", text: "Do you have an IUD?", kind: "choice", options: ["Yes", "No", "Not sure"], details: "What type, and since when?" },
      { id: "hysterectomy", short: "Hysterectomy", text: "Have you had a hysterectomy?", kind: "choice", options: ["Yes", "No", "Not sure"], details: "When? Were your ovaries removed too?" },
      { id: "tv", short: "OK with internal scan", text: "Are you OK with an internal (transvaginal) scan if needed?", kind: "choice", options: ["Yes", "No", "I'd like to talk about it first"] },
      { id: "symptoms", short: "Pain or bleeding", text: "Any pain or unusual bleeding?", kind: "choice", options: ["Pain", "Bleeding", "Both", "No"], details: "Where is the pain, and since when?" }
    ],
    staff: ["Check the bladder is full before starting. Ask about consent before any internal scan."]
  },

  ob: {
    label: "Pregnancy (OB)",
    short: "Pregnancy",
    about: "OB ultrasound",
    prep: [
      "Early pregnancy (first 3 months): drink about 1 litre (32 oz) of water an hour before and don't empty your bladder.",
      "Later pregnancy: usually no special prep. Follow what your clinic told you."
    ],
    record: [
      { label: "Pregnancy-related records", type: "condition", match: /pregnan|gestation|prenatal|preeclampsia|eclampsia/i },
      { label: "Diabetes (including gestational)", type: "condition", match: /diabetes/i },
      { label: "High blood pressure", type: "condition", match: /hypertension|preeclampsia/i },
      { label: "Earlier C-section or uterine surgery", type: "procedure", match: /cesarean|caesarean|myomectomy/i }
    ],
    questions: [
      { id: "lmp", short: "Last period", text: "First day of your last period (if you know it)", kind: "date" },
      { id: "due", short: "Due date", text: "Your due date (if you've been given one)", kind: "date" },
      { id: "earlier", short: "Earlier ultrasound", text: "Have you had an ultrasound earlier in this pregnancy?", kind: "choice", options: ["Yes", "No", "Not sure"], details: "When and where? Anything you were told?" },
      { id: "babies", short: "Number of babies", text: "How many babies are you expecting, as far as you know?", kind: "choice", options: ["One", "Twins or more", "Not sure yet"] },
      { id: "symptoms", short: "Bleeding, pain or fluid", text: "Any bleeding, pain or leaking fluid?", kind: "choice", options: ["Bleeding", "Pain", "Leaking fluid", "More than one of these", "No"], details: "When did it start, and how much?" }
    ],
    staff: ["Confirm dates (last period or due date) before measuring."]
  },

  veins: {
    label: "Leg veins (blood clot check)",
    short: "Leg veins",
    about: "Blood clot check",
    prep: ["No special prep. Wear loose trousers or shorts so your legs are easy to reach."],
    record: [
      { label: "Earlier blood clot (DVT or PE)", type: "condition", match: /thrombosis|embolism|\bDVT\b|\bPE\b/i },
      { label: "Cancer", type: "condition", match: /cancer|carcinoma|neoplasm|lymphoma|leukemia|tumor/i },
      { label: "Recent surgery or procedure", type: "procedure", match: /.+/, recentDays: 90 },
      { label: "Blood thinners", type: "medication", match: /warfarin|coumadin|heparin|enoxaparin|apixaban|eliquis|rivaroxaban|xarelto|dabigatran|pradaxa|edoxaban/i },
      { label: "Hormones (birth control or HRT)", type: "medication", match: /estradiol|ethinyl|levonorgestrel|norethindrone|drospirenone|conjugated estrogen/i }
    ],
    questions: [
      { id: "leg", short: "Which leg", text: "Which leg is the problem?", kind: "choice", options: ["Left", "Right", "Both", "Not sure"] },
      { id: "symptoms", short: "Symptoms", text: "What are you noticing? (pick all that apply)", kind: "multi", options: ["Swelling", "Pain", "Redness or warmth", "Short of breath", "None of these"] },
      { id: "when", short: "Started", text: "When did it start?", kind: "date" },
      { id: "risk", short: "Recent risk factors", text: "In the last 3 months, have you had any of these? (pick all that apply)", kind: "multi",
        options: ["Surgery or a hospital stay", "A long trip (4+ hours sitting)", "A cast or not moving much", "Pregnancy or a recent birth", "None of these"] },
      { id: "priorClot", short: "Earlier blood clot", text: "Have you ever had a blood clot?", kind: "choice", options: ["Yes", "No", "Not sure"], details: "Where was it (which leg or lungs), and when?" }
    ],
    staff: ["If the patient is short of breath or has chest pain, get help first. That can be a clot in the lungs."]
  }
};
