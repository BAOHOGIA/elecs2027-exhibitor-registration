# ELECS Vietnam 2027 – Exhibitor Registration

Responsive exhibitor application form using the supplied ELECS logo and 2027 brochure. Registration notifications are sent to **gia.bao@coex.vn** through Resend. Google Tag Manager container **GTM-NJ3QQ4HD** is installed.

## Event information
- Date: August 17–19, 2027
- Venue: Hall 2, VEC, Hanoi, Vietnam
- Booth packages and early-bird/general prices follow the supplied brochure.
- Brochure PDF: `/ELECS-Vietnam-2027-Brochure.pdf`.

## Deploy to Vercel
1. Upload all files/folders to a GitHub repository. Keep `api/` and `public/` at the project root.
2. Import the repository in Vercel.
3. Add Environment Variables in Vercel:
   - `RESEND_API_KEY` = API key from Resend
   - `FROM_EMAIL` = sender address verified by Resend
4. Redeploy after adding environment variables.
5. Submit a test registration and confirm notification at `gia.bao@coex.vn`.

## Google Tag Manager / Ads conversion
GTM container **GTM-NJ3QQ4HD** is installed:
- GTM script near the top of `<head>` in `index.html`
- GTM noscript iframe immediately after the opening `<body>` tag

After the backend confirms successful email submission, the page pushes the `generate_lead` event to `dataLayer`, with non-personal parameters `form_name`, `form_id`, `booth_type`, and `exhibition_profile`.

Ask the agency to configure:
1. GTM Custom Event trigger: `generate_lead`.
2. GA4 Event tag: event name `generate_lead` (if GA4 is in scope).
3. Google Ads Conversion Tracking tag using the agency's Conversion ID and Conversion Label, attached to the same trigger.
4. Test with GTM Preview / Tag Assistant and GA4 DebugView before campaigns go live.

The Google Ads Conversion ID and Conversion Label are intentionally not hardcoded; the agency must provide/configure them in GTM. Do not fire a conversion on button click. Do not send names, email addresses, phone numbers or company names to analytics.

The form captures UTM parameters (`utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`) and click IDs (`gclid`, `gbraid`, `wbraid`) and includes them in the internal notification email. These attribution fields are not sent in the analytics event.

## Email setup
Resend requires a verified sender domain/address. Keep the API key in Vercel Environment Variables; never place it in browser code. The exhibitor's email is used as Reply-To.

## Before public launch
- Confirm booth fees, taxes, package inclusions, deadlines and minimum booth quantity with the organizer.
- Confirm privacy wording with COEX.
- Have the agency validate GTM and conversion tags.
- Test form submission and email delivery end-to-end.

## Local preview
Run `vercel dev` from the project root. Email submission requires the two Resend environment variables.
