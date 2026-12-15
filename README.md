# ELECS Vietnam 2027 – Exhibitor Registration (Web3Forms)

Static exhibitor registration website for ELECS Vietnam 2027.

## Event details
- Date: August 17–19, 2027
- Venue: Hall 2, VEC, Hanoi, Vietnam
- Registration notification recipient: gia.bao@coex.vn
- Google Tag Manager: GTM-NJ3QQ4HD

## Before deploying
1. Create a Web3Forms access key at https://web3forms.com/ using `gia.bao@coex.vn` as the recipient.
2. Verify/activate the recipient email by following the Web3Forms email instructions.
3. Open `script.js` and replace `PASTE_YOUR_WEB3FORMS_ACCESS_KEY_HERE` with the Access Key.
4. Save and commit the change to GitHub.

The Web3Forms Access Key is designed to be used in client-side code. It is not a secret API key. Restrict allowed domains in Web3Forms if that feature is available on your plan.

## Deploy on Vercel
- Import the GitHub repository into Vercel, or upload these files to the existing repository.
- Framework Preset: Other.
- Build Command: leave empty.
- Output Directory: `.` (if Vercel requires an explicit output directory).
- Install Command: leave empty.
- Deploy.

## Files
- `index.html`: registration page and GTM installation.
- `styles.css`: responsive styling.
- `script.js`: validation, attribution capture, Web3Forms submission, and GTM conversion event.
- `public/elecs-logo.webp`: ELECS logo.
- `public/ELECS-Vietnam-2027-Brochure.pdf`: event brochure.

## Tracking
After Web3Forms confirms the submission, the page pushes `generate_lead` to `dataLayer` with `form_name`, `form_id`, `booth_type`, and `exhibition_profile`. No personal information is sent to GTM. Configure a GTM Custom Event trigger for `generate_lead` and connect GA4 / Google Ads conversion tags as required.

## Important
- Web3Forms Free currently includes 250 submissions/month. The Pro plan currently lists 10,000 submissions/month. If the account reaches its monthly limit, new submissions are stopped until the limit resets or the plan is upgraded.
- Test the live form end-to-end before advertising. Confirm the notification arrives at `gia.bao@coex.vn` and check spam/junk folders.
- Confirm the privacy notice and third-party data processing with COEX before public launch.
