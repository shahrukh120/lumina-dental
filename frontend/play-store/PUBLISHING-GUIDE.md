# MaxoDent — Google Play publishing guide

Everything you need to publish the MaxoDent Android app. Graphics are in this
folder; text blocks below are ready to copy-paste.

| File | Use in Play Console |
|---|---|
| `icon-512.png` | App icon (512×512) |
| `feature-graphic-1024x500.jpg` | Feature graphic |
| `screenshots/01…06.jpg` | Phone screenshots (1080×1920) |

---

## Step 0 — Check two things in Play Console first

1. **Account type:** *Manage account* (left menu) → look for **Account type**.
   - **Personal** → Google requires a **closed test with at least 12 testers for 14 days in a row** before you can publish publicly (Step 4).
   - **Organization** → you can go to production after review (Step 4 is optional but recommended).
2. **Unread notifications / identity verification:** open the notifications bell. If Google asks you to verify your identity or phone, finish that first — publishing is blocked until it's done.

---

## Step 1 — Create your upload key (you do this — keeps your passwords private)

Every Play upload must be signed with *your* private key. Run in Terminal:

```bash
mkdir -p ~/maxodent-keys && "/Applications/Android Studio.app/Contents/jbr/Contents/Home/bin/keytool" -genkeypair -v -keystore ~/maxodent-keys/maxodent-upload.jks -alias maxodent-upload -keyalg RSA -keysize 2048 -validity 10000
```

- Choose a strong password (you'll be asked once; the key uses the same password).
- Name / organisation questions: your name, "SK ByteLabs", Ballia, Uttar Pradesh, `IN`.

Then create the private settings file the build reads:

```bash
cp ~/maxodental/frontend/android/keystore.properties.example ~/maxodental/frontend/android/keystore.properties
```

Open `frontend/android/keystore.properties` and replace both `YOUR_…_PASSWORD`
values with your password. This file and the `.jks` key are **git-ignored** —
they never go to GitHub.

**Back up now:** copy the `~/maxodent-keys` folder somewhere safe (e.g. an
encrypted USB / cloud drive) and save the password in a password manager.
(If it's ever lost, Google can reset an upload key, but it takes days.)

➡️ Tell Claude "key is ready" — it will build the signed release (`.aab`).
The file will be: `frontend/android/app/build/outputs/bundle/release/app-release.aab`

---

## Step 2 — Create the app

Play Console → **Create app**

| Field | Value |
|---|---|
| App name | `MaxoDent Dental Care Clinic` |
| Default language | English (India) – en-IN |
| App or game | App |
| Free or paid | Free *(can't change to paid later)* |
| Declarations | tick both (policies + US export laws) |

---

## Step 3 — "Set up your app" (Dashboard checklist)

### Privacy policy
`https://www.maxodent.co.in/privacy`

### App access
**All functionality is available without special access** (no login for patients).

### Ads
**No, my app does not contain ads.**

### Content rating (questionnaire)
- Email: your contact email · Category: **All other app types** (or the closest non-game category offered)
- Violence, sexual content, language, drugs, gambling: **No** to all
- Users can interact / share content? **Yes** — patients can post public reviews (moderated: the clinic can delete reviews)
- Shares user location? **No** · Allows purchases? **No**
- If asked about AI-generated content: **Yes** — an AI assistant answers general dental questions; users can report replies in-app

### Target audience
**18 and over** (avoids the stricter children's-app requirements).
Appeal to children: **No**.

### News app
**No.**

### Data safety
Data collection: **Yes, the app collects data.** Encrypted in transit: **Yes.**
Users can request deletion: **Yes** (by email/phone — see privacy policy).
No account creation in the app.

| Data type | Collected? | Shared? | Details |
|---|---|---|---|
| **Personal info → Name** | Yes, optional | No | Only if the user writes a review. Purpose: App functionality. Stored. |
| **App activity → Other user-generated content** | Yes, optional | No | Review text + rating. Purpose: App functionality. Stored, shown publicly. |
| **Messages → Other in-app messages** | Yes, optional | No* | AI chat messages. Purpose: App functionality. **Processed ephemerally** (not stored). |
| Everything else (location, contacts, photos, device IDs, financial, health records…) | **No** | — | |

\*Messages go to Google Gemini as a *service provider* acting for us — Play does
not count that as "sharing".
The appointment form is **not** collected: it only prepares a WhatsApp message on the user's phone.

### Government app · Financial features
**No** · **None**

### Health apps declaration
Choose the category that matches a **clinic information / appointment contact**
app (e.g. healthcare services). The app does **not** diagnose, treat, monitor
health data, or act as a medical device.

### Store settings
- App category: **Medical**
- Contact email: *(required, shown publicly — consider the clinic's email)*
- Phone: `+91 87917 85177` · Website: `https://www.maxodent.co.in`

### Main store listing
Upload the graphics from this folder, then paste:

**Short description** (≤80 chars)
```
Dental & maxillofacial care in Ballia. Call, WhatsApp or get directions.
```

**Full description**
```
MaxoDent Dental Care Clinic — complete dental & maxillofacial care under one roof in Ballia, Uttar Pradesh, led by Dr. Md S T Khan (BDS, AMU · MDS).

WHAT YOU CAN DO IN THE APP
• Explore our treatments — braces, root canal (RCT), tooth extraction, wisdom-tooth surgery, dental implants, gum treatment, cosmetic dentistry and maxillofacial surgery
• Read detailed "Learn More" information before your visit
• Call or WhatsApp the clinic in one tap to book an appointment
• Get directions to both of our clinics
• See photos of the clinic and treatments
• Read reviews from real patients — and add your own
• Ask our AI assistant general questions about dental care

OUR CLINICS
Main Clinic — Apoorva Hospital & Research Centre, Bansdih Road, Ballia
Mon–Sat: 10:00 AM – 5:00 PM · Sunday: emergencies

Baheri Clinic — Delhi Public Convent School, Baheri, Ballia
Daily: 5:00 PM – 9:00 PM

ABOUT DR. MD S T KHAN
Maxillofacial surgeon and radiologist trained at Aligarh Muslim University (AMU), with expertise in oral & maxillofacial surgery, dental implants, periodontology and advanced dental diagnostics.

Phone / WhatsApp: +91 87917 85177
Website: www.maxodent.co.in

The AI assistant provides general information only and is not a substitute for professional medical advice. For diagnosis and treatment, please consult the doctor.
```

---

## Step 4 — Closed test (required for Personal accounts)

1. **Testing → Closed testing → Create track** (or use the default "Alpha").
2. **Testers:** create an email list with **at least 12 people** (their Google/Gmail
   addresses — family, friends, staff, patients with Android phones).
3. **Create release** → upload `app-release.aab` → accept **Play App Signing**
   (Google keeps the final signing key safe) → release name `1.0.0` →
   release notes: `First release of the MaxoDent app.` → **Review → Start rollout**.
4. Copy the **opt-in link** and send it to your testers. Each tester must
   **open the link, tap "Become a tester", then install the app from Play**.
5. Keep **12+ testers opted in for 14 consecutive days.** Ask them to open the
   app a few times — Google looks for real usage.

## Step 5 — Go live

1. After 14 days: Dashboard → **Apply for production** → answer the short
   questions about your test (what testers did, what you fixed).
2. Google reviews (usually a few days).
3. **Production → Create release** → promote the tested build → **Roll out**.
   First review of a new app can take up to ~7 days.

---

## Releasing updates later

1. Make changes, then in `frontend/android/app/build.gradle` increase
   `versionCode` by 1 (e.g. 1 → 2) and update `versionName` (e.g. `1.0.1`).
2. Build the new `.aab` (ask Claude) and upload it as a new release.

Content changes made in the admin panel (services, gallery, reviews) appear in
the app instantly — no Play update needed.

## Before you submit — strongly recommended

- **Upgrade the Render backend** from the free plan (~$7/month). On the free plan
  the server sleeps; the first app open can show empty sections for up to a
  minute — Google's reviewers may see that too.
