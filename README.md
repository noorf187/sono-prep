# Sono Prep

**A pre-scan card a patient shares with their sonographer before an ultrasound.**

Sono Prep is a patient-facing SMART on FHIR app. The patient signs in to the SMART Health IT R4 sandbox, and the app turns their record into one "pre-scan card": BMI, blood pressure, height and weight with dates, allergies, active medication orders, active problems, recent surgeries, and a short list of things for the sonographer to check (like a blood thinner or a recent surgery). Built for HL7 Break the Code, Fall 2026.

- **Live app:** https://noorf187.github.io/sono-prep/
- **Demo video:** https://youtu.be/Pdtw3eCzF5c

All data is synthetic test data from the SMART sandbox.

---

## Launch instructions

No accounts, settings, or installs needed.

1. Open **https://noorf187.github.io/sono-prep/**
2. Click **Sign in**. You are sent to the SMART Health IT R4 sandbox (`launch.smarthealthit.org`) in **patient standalone launch** mode.
3. On **Patient Login**, choose a test patient from the dropdown and click **Login** (any password works). The list shows 10 synthetic patients (the most the sandbox page can show), set in `demo-patients.js`.
4. On **Authorize App Launch**, review the permissions and click **Approve**.
5. You come back to Sono Prep. A successful launch shows the patient's name, gender, birth date and age, then the question **"What scan are you having?"** (or the **Pre-scan card**, if you already picked a scan for that patient in this browser).

**Try this to confirm it works:** sign in as **Mr. Adán Portillo**, pick **Carotid**, then open tab **3 · Pre-scan card**. It should show his BMI, blood pressure, height and weight with dates, and the "Things to check before scanning" box should flag **Warfarin** as a possible blood thinner. The "From the health record (only what matters for a carotid scan)" list should show his **Stroke** and **Atrial Fibrillation**, and any answers you give in tab **2 · Pre-scan questions** appear on the card. Then click **Sign out**, sign in as **Mr. Abdul Koepp**, and check that Allergies says "No allergy records found. That doesn't mean no allergies, so ask the patient."

To switch patients, click **Sign out** at the top right first, then sign in again and pick a different name.

| Page | URL |
| --- | --- |
| Start page | https://noorf187.github.io/sono-prep/ |
| Sign-in (starts SMART launch) | https://noorf187.github.io/sono-prep/launch.html |
| Health check | https://noorf187.github.io/sono-prep/health.html |

---

## Requirement 1: Working app and clear purpose

- **Who it's for:** a patient getting an ultrasound, and the sonographer who scans them.
- **Problem:** before a scan, sonographers often rely on a paper form or have to dig through the chart for the few things that matter for the scan (blood thinners, recent surgeries, body habitus, allergies).
- **What the user can do:** sign in with their own health record and get one screen with the pre-scan card, a "things to check" list, and their full record in its own tab. They can also make a SMART Health Link QR code to share it.
- **What I added beyond the starter app:**
  - A **scan type picker** (carotid, abdomen, pelvis, pregnancy, leg veins). Each scan type has its own prep instructions, its own pre-scan questions, and its own list of things to look for in the record. The carotid list follows the patient history items in the [SVU carotid duplex guideline](https://higherlogicdownload.s3.amazonaws.com/SVUNET/93e4ce97-295d-41d8-a606-4285fd50dd27/UploadedImages/Documents/SVU%20Guideline%20Carotid%202011.pdf): stroke/TIA, atrial fibrillation, risk factors (blood pressure, cholesterol, diabetes, heart disease, smoking, age), earlier vascular surgery, blood thinners, symptoms and side, plus a reminder to take blood pressure in both arms
  - **Pre-scan questions** the patient can answer ahead of time. The answers go on the card, marked as patient-reported, and anything unanswered goes in a "Not answered yet, so ask the patient about" box
  - The **Pre-scan card** (BMI, blood pressure, height, weight, allergies, active medication orders, active problems, surgeries and procedures in the last 2 years)
  - **"Things to check before scanning" flags:** possible blood thinners (name match on active medications), recent surgery in the last 2 years, BMI of 35 or higher, and any part of the record that couldn't load
  - **Display fixes:** blood pressure shown as systolic/diastolic, dates on every item, sensible rounding, only the newest result for each test, immunizations grouped with dose counts, and the full record grouped with active items first
  - **Accuracy fixes:** failed searches say "Couldn't load" instead of "None recorded"
  - New scope `patient/Procedure.read` to get surgeries

## Requirement 2: FHIR data retrieval and use

- **Sandbox:** SMART Health IT R4 sandbox (`https://launch.smarthealthit.org/v/r4/...`), FHIR R4.
- **Resources requested** (all for the signed-in patient, read only):

| Resource | Example request | Used for |
| --- | --- | --- |
| Patient | `GET Patient/{id}` (via `client.patient.read()`) | Name, gender, birth date, age |
| Observation | `GET Observation?patient={id}&_sort=-date&_count=200` | BMI (LOINC 39156-5), blood pressure (85354-9 or 55284-4, with systolic 8480-6 and diastolic 8462-4 in `component`), height (8302-2), weight (29463-7), other latest results |
| AllergyIntolerance | `GET AllergyIntolerance?patient={id}` | Allergies |
| MedicationRequest | `GET MedicationRequest?patient={id}` | Current (status `active`) and past medications, blood thinner flag |
| Condition | `GET Condition?patient={id}` | Active problems (clinicalStatus `active`) and full problem list |
| Procedure | `GET Procedure?patient={id}&_sort=-date` | Surgeries and procedures in the last 2 years, recent surgery flag |
| Immunization | `GET Immunization?patient={id}` | Immunization history |

- **How it gets the right patient:** after sign-in, `FHIR.oauth2.ready()` gives a client that knows the patient id from the launch context (`client.patient.id`). Every search uses it, for example `Observation?patient={id}&_sort=-date&_count=200`. Nothing is hardcoded.
- **How the resources relate:** every Observation, Condition, MedicationRequest, AllergyIntolerance, Procedure and Immunization points back to the Patient through its `subject`/`patient` reference, which is why searching by `patient={id}` returns only that person's data.
- **Code:** `loadSummary()` and `search()` in `index.html` make the requests. `showSummary()`, `showVitals()` and `showFlags()` turn the responses into the card.

## Requirement 3: SMART workflow and settings

| Setting | Value in this app | Where |
| --- | --- | --- |
| Launch type | Standalone patient launch (the patient opens the app themselves). Launch option `3` in the sandbox launch settings. | `launch.html` |
| FHIR server (iss) | SMART Health IT R4 sandbox: `https://launch.smarthealthit.org/v/r4/sim/{launch settings}/fhir`. fhirclient reads `{iss}/.well-known/smart-configuration` to find the authorization and token endpoints. | `launch.html`, `sandboxIss` |
| Client ID | `my_web_app`, the public ID that tells the authorization server which app is asking. It is not a secret. This is a public browser app, so there is **no client secret**. An access token is different again: it's the temporary pass the app gets after the user approves. | `launch.html` |
| Scopes | `launch/patient openid fhirUser patient/Patient.read patient/AllergyIntolerance.read patient/Condition.read patient/MedicationRequest.read patient/Immunization.read patient/Observation.read patient/Procedure.read` | `launch.html` |
| Redirect URI | `https://noorf187.github.io/sono-prep/index.html` (written as `index.html` in the code, and fhirclient turns it into the full URL). It must match what the app is registered with, so the code can't be sent somewhere else. | `launch.html` |

**What each scope is for:** `launch/patient` asks for patient context (which patient). `openid` and `fhirUser` ask who signed in. Each `patient/X.read` lets the app read that resource type for the patient in context only. They're all read-only because the app never changes the record. The server can grant less than requested, and the app handles that by showing "Couldn't load" for any section that is refused.

**The flow, step by step:**

1. `launch.html` calls **`FHIR.oauth2.authorize()`** with the client ID, scopes, redirect URI and iss. fhirclient finds the endpoints from `/.well-known/smart-configuration` and sends the browser to the sandbox's authorization endpoint.
2. The patient picks who they are, logs in, and approves the scopes on the sandbox's page (the app never sees a password).
3. The sandbox redirects the browser back to `index.html?code=...&state=...` with a short-lived **authorization code**.
4. `index.html` calls **`FHIR.oauth2.ready()`**, which checks the `state`, sends the code to the token endpoint, and gets back an **access token** plus the **patient id** (patient context). The fhirclient library also adds PKCE (a one-time secret that proves the same app that asked for the code is the one trading it in) when the server's smart-configuration says it supports it.
5. The app uses that token to make FHIR requests: `client.patient.read()` and the searches in `loadSummary()`.

**What the library handles:** finding the endpoints, creating and checking `state`, PKCE, the code-for-token exchange, and adding the access token to each request. **Where OpenID Connect fits:** because the app asks for `openid`, the token response also includes an ID token, which says who signed in. The access token is what gets the FHIR data.

So: redirect → authorization code → access token → FHIR requests for the patient in context.

## Requirement 4: Accurate and understandable information

- Each vital shows its **date**, so old data is obvious. **Earlier readings** opens under each one to show up to 10 older values with their dates.
- Blood pressure reads **both numbers** from `component`. The sandbox uses the older code 55284-4 for blood pressure, so the app checks for both codes.
- Numbers are **rounded** (for example LDL 105 mg/dL, not 105.12004564964084).
- Only the **newest result per test** is shown in "Latest results".
- **Missing is not the same as none:** if there are no allergy records, the card says "No allergy records found. That doesn't mean no allergies, so ask the patient." Empty meds say "No active medication orders found in the record. Ask the patient what they take."
- **Prescribed is not the same as taking it:** a MedicationRequest only shows that something was ordered. Adán Portillo has an active warfarin order from 1995, so the flag shows the order date and says "An order doesn't prove they take it, so ask."
- **Unconfirmed is not the same as diagnosed:** the app reads both `clinicalStatus` and `verificationStatus`. Conditions and allergies marked `refuted` or `entered-in-error` are left out, and `unconfirmed`, `provisional` or `differential` ones are labelled "not confirmed" (see `isValidRecord()` and `statusText()` in `index.html`).
- **Gaps are listed, not hidden:** scan-specific items that aren't in the record go in a "Not in the record, so ask the patient about" box on the card.
- **Failed is not the same as empty:** if a search fails or a scope isn't granted, that section says "Couldn't load this from the record" and a flag warns that the card may be missing information.
- **Limits:** the blood thinner flag is a simple name match and can miss drugs. The surgery flag uses keywords in the procedure name. "Active medication orders" means MedicationRequest status `active`, which depends on how up to date the record is. The flags are reminders, not medical advice.

## Requirement 5: Responsible development

- **Synthetic data only:** all patients are generated test patients in the public SMART sandbox.
- **No secrets:** the app is a public client with no client secret. There are no passwords, API keys or tokens in this repo or the video. fhirclient keeps the access token in the browser's `sessionStorage` for that tab only, and **Sign out** clears it.
- **Read only:** every scope is `.read`. The app never creates, changes or deletes data.
- **Patient answers stay in the browser:** the scan choice and pre-scan answers are saved in the browser's `localStorage` on that device only. They are never written to the FHIR server and are not in the repo.
- **What it can't do yet:** see Future improvements below. In short, the sandbox records mostly stop around 2020, so the "last 2 years" surgery check rarely finds anything there, it doesn't check medications against a full drug database, it doesn't know which body part had a recent surgery, and it only works with the SMART sandbox (a real hospital would need to register the app and give it a client ID).

## Requirement 6: Kill the Clipboard

The app can share the pre-scan card as a **SMART Health Link**. In tab **4 · Share**, **Create health link** builds a FHIR `document` Bundle (a Composition plus the resources it points to), encrypts it in the browser with a random key, hosts the encrypted file on the public SHL demo server (`api.vaxx.link`), and shows a QR code. The key is only in the link, so the server can't read the data.

- **What it shares:** the pre-scan card. That means the patient's answers for the picked scan (as a QuestionnaireResponse, plus a readable list), allergies, active medication orders, active problems, procedures in the last 2 years, and the latest BMI, height, weight and blood pressure.
- **What the person scanning sees:** a web page (viewer.tcpdev.org) with the patient's name and birth date and a section for each of those, with dates.
- **How it cuts down on paperwork:** instead of filling in a clipboard form at check-in, the patient answers the pre-scan questions at home, shows the QR code, and the sonographer sees the answers and the relevant record in one place. The sonographer still confirms everything with the patient.
- **What works now:** picking a scan, answering the questions, creating the link and QR code, and opening it in the viewer. **Planned:** see Future improvements.

## Future improvements

These are not built yet and are not shown as working in the app:

- Let the sonographer send updated answers back to the patient's record (right now the app is read-only)
- Make the health link expire after the appointment, to protect the patient's privacy (right now it doesn't expire)
- Check medications against a real drug database instead of a name match
- Match recent surgeries to the area being scanned, so the flags can focus on that area
- Run against a real hospital's FHIR server (needs app registration and a client ID from that hospital)

---

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Redirect target after sign-in. Runs `FHIR.oauth2.ready()`, loads the data, and shows the pre-scan card, full record and SMART Health Link. |
| `launch.html` | Starts the SMART standalone patient launch with `FHIR.oauth2.authorize()`. |
| `launch/launch.html` | Optional: pick a patient from the full sandbox patient browser. |
| `demo-patients.js` | The 10 synthetic patients shown on the sandbox login page. |
| `scan-types.js` | The scan types: prep, pre-scan questions, and what to look for in the record for each scan. |
| `pages.css` | Look of the small pages (sign-in, patient picker, health check). |
| `health.html` | Static hosting check. |
| `.nojekyll` | Serves the files as-is on GitHub Pages. |

Built from the [Break the Code starter app](https://github.com/samoanGuy7/Smart-App). I designed the features (who the app is for, what goes on the pre-scan card, which flags to show), used an AI coding assistant to write parts of the code, and tested and reviewed every change with sandbox patients.
