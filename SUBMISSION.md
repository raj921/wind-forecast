# Full Stack SWE Challenge — Submission Checklist

Use this checklist before sending your submission email to **hiring@reint.ai**.

---

## 1. Git repo and zip

- [ ] Ensure all changes are committed in `wind-forecast` (or your chosen repo root).
- [ ] Create zip **including** the `.git` directory so reviewers can see commit history.

**From the repo root (e.g. `wind-forecast`):**

```bash
cd /path/to/wind-forecast
zip -r ../wind-forecast-submission.zip . -x "node_modules/*" -x ".next/*"
```

If you want to include **everything** (no exclusions) so the repo is self-contained and `.git` is included:

```bash
cd /path/to/wind-forecast
zip -r ../wind-forecast-submission.zip .
```

*(Excluding `node_modules` and `.next` keeps the zip smaller; reviewers can run `npm install` and `npm run build`.)*

- [ ] Upload the zip to Google Drive.
- [ ] Set sharing to **“Anyone with the link”** (or as required) and copy the shareable link.

---

## 2. Demo video (Unlisted YouTube, max 5 minutes)

- [ ] Screen recording with narration.
- [ ] Cover **front-end** (UI, controls, chart, responsiveness).
- [ ] Cover **back-end** (API, data flow, Elexon integration).
- [ ] Summarize **analysis** (notebooks: error analysis, reliability, recommendations).
- [ ] Upload to YouTube and set visibility to **Unlisted**.
- [ ] Copy the video URL.

---

## 3. Deploy the app

- [ ] Deploy to **Vercel** or **Heroku** (or another host).
- [ ] Update the **“Link to the deployed application”** section in `README.md` with the live URL.
- [ ] Commit and re-zip if you already created the zip before updating the README.

---

## 4. Email to hiring@reint.ai

**Subject:** `Full Stack SWE challenge submission`

**Content (fill in the placeholders):**

```
Demo video link: <unlisted YouTube link>
App demo link: <Vercel/Heroku or live app URL>
Repo link: <Google Drive link to the zip>

Name: <Your name>
Wellfound URL: <Your Wellfound profile URL>
LinkedIn URL: <Your LinkedIn profile URL>
Resume: <Google Drive link to your resume>
Phone no.: <Your phone number>
```

Sending this email is sufficient; no separate Wellfound message is needed.

---

## 5. Optional pre-send checks

- [ ] README has: file/directory details, how to start the app, deployed app link.
- [ ] Zip includes `.git` (check: `unzip -l wind-forecast-submission.zip | head -30`).
- [ ] Video is unlisted and under 5 minutes.
- [ ] All links in the email open correctly.

Good luck with your submission.
