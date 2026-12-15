// ELECS Vietnam 2027 Exhibitor Registration
// Web3Forms sends submissions directly from the browser to the verified recipient.
// Replace the placeholder below with the Access Key generated at https://web3forms.com/.

const WEB3FORMS_ACCESS_KEY = 'cce5ba13-7250-4c4c-9310-393527d1b763';

window.dataLayer = window.dataLayer || [];

function getAttribution() {
  const params = new URLSearchParams(window.location.search);
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid'];
  const attribution = {};
  keys.forEach((key) => {
    const value = params.get(key);
    if (value) attribution[key] = value.slice(0, 500);
  });
  attribution.landing_page = window.location.href.split('#')[0].slice(0, 1500);
  attribution.referrer = document.referrer.slice(0, 1000);
  return attribution;
}

const form = document.getElementById('registrationForm');
const submitButton = document.getElementById('submitButton');
const message = document.getElementById('formMessage');

function checkedValues(name) {
  return [...form.querySelectorAll(`[name="${name}"]:checked`)].map((el) => el.value);
}

function showMessage(type, text) {
  message.className = `form-message ${type}`;
  message.textContent = text;
  message.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  message.className = 'form-message';
  message.textContent = '';

  if (!form.reportValidity()) return;

  const profile = checkedValues('profile');
  if (profile.length === 0) {
    showMessage('error', 'Please select at least one exhibition profile.');
    return;
  }

  if (WEB3FORMS_ACCESS_KEY === 'PASTE_YOUR_WEB3FORMS_ACCESS_KEY_HERE') {
    showMessage('error', 'The registration form is not configured yet. Please contact the organizer.');
    return;
  }

  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());
  const attribution = getAttribution();

  // Convert multi-select fields to readable email values.
  data.profile = profile.join(', ');
  data.expectations = checkedValues('expectations').join(', ') || '—';
  data.contactPreference = checkedValues('contactPreference').join(', ') || '—';
  data.source = checkedValues('source').join(', ') || '—';
  data.privacyConsent = formData.get('privacyConsent') ? 'Yes' : 'No';
  data.marketingConsent = formData.get('marketingConsent') ? 'Yes' : 'No';

  // Internal notification metadata. These fields are included in the email, not sent to GTM.
  Object.entries(attribution).forEach(([key, value]) => {
    data[key] = value || '—';
  });

  // Web3Forms reserved fields.
  const payload = {
    ...data,
    access_key: WEB3FORMS_ACCESS_KEY,
    subject: `ELECS Vietnam 2027 – New Exhibitor Registration: ${data.companyName}`,
    from_name: 'ELECS Vietnam 2027 Exhibitor Registration',
    replyto: data.email,
    botcheck: ''
  };

  // Honeypot: silently discard automated submissions without exposing the filter.
  if (String(data.companyFax || '').trim()) {
    form.reset();
    showMessage('success', 'Thank you. Your registration has been submitted successfully. The ELECS Vietnam team will contact you soon.');
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Submitting…';

  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    let result = {};
    try {
      result = await response.json();
    } catch (_) {
      throw new Error('The email service returned an unexpected response. Please try again.');
    }

    if (!response.ok || result.success !== true) {
      const detail = result.message || result.body?.message;
      if (response.status === 429) {
        throw new Error('The registration service has reached a temporary submission limit. Please try again later or contact the organizer.');
      }
      throw new Error(detail || 'Unable to submit your registration. Please try again.');
    }

    // Fire the conversion only after Web3Forms confirms successful acceptance.
    // Never send names, emails, phone numbers, or company names to analytics.
    window.dataLayer.push({
      event: 'generate_lead',
      form_name: 'ELECS Vietnam 2027 Exhibitor Registration',
      form_id: 'registrationForm',
      booth_type: data.boothType || '',
      exhibition_profile: profile
    });

    form.reset();
    showMessage('success', 'Thank you. Your registration has been submitted successfully. The ELECS Vietnam team will contact you soon.');
  } catch (error) {
    showMessage('error', error.message || 'Something went wrong. Please try again later.');
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Submit Registration <span>→</span>';
  }
});
