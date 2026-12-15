// GTM container is installed in index.html. Capture campaign attribution for internal lead reporting.
window.dataLayer = window.dataLayer || [];
function getAttribution() {
  const params = new URLSearchParams(window.location.search);
  const keys = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','gbraid','wbraid'];
  const attribution = {};
  keys.forEach(key => { const value = params.get(key); if (value) attribution[key] = value.slice(0, 500); });
  attribution.landing_page = window.location.href.split('#')[0].slice(0, 1500);
  attribution.referrer = document.referrer.slice(0, 1000);
  return attribution;
}

const form = document.getElementById('registrationForm');
const submitButton = document.getElementById('submitButton');
const message = document.getElementById('formMessage');

function values(name) {
  return [...form.querySelectorAll(`[name="${name}"]:checked`)].map(el => el.value);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  message.className = 'form-message';
  message.textContent = '';

  if (!form.reportValidity()) return;
  if (values('profile').length === 0) {
    message.className = 'form-message error';
    message.textContent = 'Please select at least one exhibition profile.';
    return;
  }

  const data = Object.fromEntries(new FormData(form).entries());
  data.profile = values('profile');
  data.expectations = values('expectations');
  data.contactPreference = values('contactPreference');
  data.source = values('source');
  data.attribution = getAttribution();

  submitButton.disabled = true;
  submitButton.textContent = 'Submitting…';
  try {
    const response = await fetch('/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Unable to submit your registration.');
    // Conversion event fires only after the backend confirms successful submission.
    // Configure a GTM Custom Event trigger for "generate_lead".
    window.dataLayer.push({
      event: 'generate_lead',
      form_name: 'ELECS Vietnam 2027 Exhibitor Registration',
      form_id: 'registrationForm',
      booth_type: data.boothType || '',
      exhibition_profile: data.profile || []
    });
    form.reset();
    message.className = 'form-message success';
    message.textContent = 'Thank you. Your registration has been submitted successfully. The ELECS Vietnam team will contact you soon.';
    message.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } catch (error) {
    message.className = 'form-message error';
    message.textContent = error.message || 'Something went wrong. Please try again later.';
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Submit Registration <span>→</span>';
  }
});
