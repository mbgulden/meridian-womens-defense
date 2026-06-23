/**
 * Email Service Integration for Meridian Women's Defense Academy
 * Handles email triggers, templates, and API communication with ESPs (ConvertKit, MailerLite, Brevo).
 */

// Default configuration/constants
export const DEFAULT_WAIVER_LINK = 'https://www.meridianwomensdefense.com/waiver/';
export const DEFAULT_REVIEW_LINK = 'https://www.meridianwomensdefense.com/review/';
export const DEFAULT_LOCATION = '123 E Main St, Meridian, ID 83642';
export const DEFAULT_SIGNATURE = 'Sarah Jenkins, Founder & Lead Instructor\nMeridian Women\'s Defense Academy';

/**
 * Generate the confirmation, pre-class safety, and post-class celebration emails
 * based on student and class details.
 */
export function generateEmails({
  studentName,
  classTitle = 'Idaho Enhanced Concealed Carry for Women',
  classDate = 'Saturday, June 27, 2026',
  classTime = '9:00 AM - 5:00 PM',
  classLocation = DEFAULT_LOCATION,
  waiverLink = DEFAULT_WAIVER_LINK,
  reviewLink = DEFAULT_REVIEW_LINK,
  signature = DEFAULT_SIGNATURE
}) {
  const firstName = studentName ? studentName.trim().split(' ')[0] : 'there';
  const classDateTimeString = `${classDate} at ${classTime}`;

  // Email 1: Confirmation & Logistics Checklist (Immediate)
  const email1 = {
    id: 1,
    name: 'Email 1: The Instant Confirmation & Logistics Checklist',
    timing: 'Immediately after purchase',
    trigger: 'Class Booking / Payment Fired',
    subject: 'You’re in! Important steps for your upcoming class...',
    body: `Hi ${firstName},

First, take a deep breath and celebrate taking a massive step toward your personal safety and confidence. We are incredibly honored and excited to welcome you to our upcoming training session!

Here are the explicit operational details you need to know right now:

* **Class Name:** ${classTitle}
* **Date & Time:** ${classDateTimeString}
* **Location:** ${classLocation}

**CRITICAL NEXT STEP:** Before you arrive, we need you to sign our digital liability and safety waiver. This saves us massive time on class day and lets us get straight to the empowering material. Please click the secure link below to sign it on your phone or computer right now:
👉 ${waiverLink}

We will send over a complete dress-code guide and mental prep tips a few days before we meet. If you have any immediate questions or are feeling a bit nervous, just reply directly to this email. We've got your back.

Stay safe and confident,
${signature}`
  };

  // Email 2: Pre-Class Safety & Clothing Dress Code (3 Days Prior)
  const email2 = {
    id: 2,
    name: 'Email 2: Safety Prep & Clothing Dress Code',
    timing: '3 days prior to class date',
    trigger: `Date-based: 3 days prior to ${classDate}`,
    subject: 'What to wear and what to expect (3 days until class!)',
    body: `Hi ${firstName},

We are just three days away from training together! It is completely natural to feel a mix of excitement and nerves right now—especially if you have never handled a firearm before. Our classroom and range environment is strictly built to be zero-judgment, zero-pressure, and 100% supportive.

To ensure you feel fully comfortable and physically safe on the live-fire range, please strictly follow this clothing guide:

* **No Low-Cut Shirts:** Wear a high-neck shirt, crew neck, or t-shirt. On a live range, hot brass casings fly when shots are fired. A high-neck shirt prevents hot brass from slipping down your clothing.
* **Closed-Toe Shoes Only:** Sneakers, running shoes, or sturdy boots are perfect. Absolutely no sandals, flip-flops, or open shoes are allowed on the firing line.
* **Bring a Baseball Cap / Brimmed Hat:** This blocks any stray brass from hitting your forehead or face and helps keep your eyes fully shaded and focused.
* **Hair Styling:** If you have long hair, please bring a hair tie to keep it securely pulled back away from your face and eyes.

If you are renting a firearm from us, everything will be clean and ready for you at your designated lane. If you are bringing your own personal handgun, please remember to keep it fully unloaded inside its secure case until your instructor specifically tells you to open it on the range line.

Get some great rest, and we will see you very soon!

Warmly,
${signature}`
  };

  // Email 3: Celebration & Review Request (1 Day Post-Class)
  const email3 = {
    id: 3,
    name: 'Email 3: The Celebration & Review Generation Script',
    timing: '24 hours following class completion',
    trigger: `Date-based: 1 day following ${classDate}`,
    subject: 'You did it! 🎉 (Plus, a quick favor...)',
    body: `Hi ${firstName},

You did it! You walked into a challenging environment, faced down any lingering anxieties, and walked out a more dangerous, confident, and prepared woman. You should be incredibly proud of your performance on the live-fire range yesterday.

As a small local business here in Meridian, our absolute best way to reach more moms, daughters, and professionals in the Treasure Valley is through real word-of-mouth success stories.

If you felt safe, supported, and empowered during our time together, could you please take 60 seconds to share your experience on our public Google listing? Your words might be the exact encouragement another nervous woman needs to read to take control of her own personal safety.
👉 ${reviewLink}

Keep practicing the fundamentals we covered, remember to maintain your situational awareness wherever you go, and let us know when you're ready to step up to our advanced tactical workshops!

In solidarity and safety,
${signature}`
  };

  // Lead Magnet Email (Immediate for Lead Magnet trigger)
  const leadMagnetEmail = {
    id: 4,
    name: 'Lead Magnet: PDF Guide Delivery',
    timing: 'Immediately after opt-in',
    trigger: 'Beginner\'s Guide Form Submission',
    subject: 'Your Free Guide: 5 Things Every Woman Should Know Before Her First Range Visit',
    body: `Hi ${firstName},

Here is your free guide: **5 Things Every Woman Should Know Before Her First Range Visit**!

We created this guide specifically to remove the mystery around visiting a range and to help you feel confident, prepared, and safe.

👉 [Download the Personal Safety Guide PDF](https://www.meridianwomensdefense.com/guide/beginners-guide-to-personal-safety.pdf)

Here is a quick overview of what you will discover in the guide:
1. What type of clothing to wear to stay safe from hot brass (and why high-neck shirts are mandatory).
2. How to mentally prepare for the sound and physical feedback of gunfire.
3. Why training in a supportive, zero-judgment, women-only environment changes the learning dynamic.

In a couple of days, we'll send a brief follow-up to answer any questions you might have about taking your next step.

Stay safe and confident,
${signature}`
  };

  return {
    sequence: [email1, email2, email3],
    leadMagnet: leadMagnetEmail
  };
}

/**
 * Simulate or perform real API calls to ConvertKit, MailerLite, or Brevo.
 */
export async function triggerESP({
  provider,
  apiKey,
  email,
  name,
  tags = [],
  customFields = {},
  options = {}
}) {
  const isMock = !apiKey || apiKey.trim() === '' || options.mock === true;

  if (isMock) {
    console.log(`[MOCK ESP] Triggered integration for provider: ${provider}`);
    console.log(`[MOCK ESP] Subscriber: ${name} (${email})`);
    console.log(`[MOCK ESP] Tags: ${tags.join(', ')}`);
    console.log(`[MOCK ESP] Custom Fields:`, customFields);
    return {
      success: true,
      mode: 'mock',
      provider,
      subscriber: { name, email },
      tags,
      customFields,
      timestamp: new Date().toISOString()
    };
  }

  try {
    switch (provider.toLowerCase()) {
      case 'convertkit':
        return await sendToConvertKit(apiKey, email, name, tags, customFields, options);
      case 'mailerlite':
        return await sendToMailerLite(apiKey, email, name, tags, customFields, options);
      case 'brevo':
        return await sendToBrevo(apiKey, email, name, tags, customFields, options);
      default:
        throw new Error(`Unsupported email service provider: ${provider}`);
    }
  } catch (error) {
    console.error(`[ESP ERROR] Failed to send to ${provider}:`, error);
    return {
      success: false,
      mode: 'live',
      provider,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
}

// ConvertKit API Integration
async function sendToConvertKit(apiKey, email, name, tags, customFields, options) {
  // ConvertKit Form Subscribe endpoint or Tag Subscribe endpoint
  // Reference: https://developers.convertkit.com/v3.html
  const firstName = name.trim().split(' ')[0];
  
  // We can subscribe them to a form or add a tag.
  // In ConvertKit, subscribing to a form can trigger an automated sequence.
  // We'll use the subscribe endpoint. If options.formId is provided, we use it;
  // otherwise, we fall back to general subscribers endpoint.
  const formId = options.formId || 'default';
  const url = `https://api.convertkit.com/v3/forms/${formId}/subscribe`;
  
  const payload = {
    api_key: apiKey,
    email: email,
    first_name: firstName,
    fields: customFields,
    tags: tags
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`ConvertKit API returned status ${response.status}: ${errText}`);
  }

  const data = await response.json();
  return {
    success: true,
    mode: 'live',
    provider: 'ConvertKit',
    data,
    timestamp: new Date().toISOString()
  };
}

// MailerLite API Integration
async function sendToMailerLite(apiKey, email, name, tags, customFields, options) {
  // MailerLite V2/V3 API integration
  // Reference: https://developers.mailerlite.com/
  const url = 'https://connect.mailerlite.com/api/subscribers';
  
  const payload = {
    email,
    fields: {
      name,
      ...customFields
    },
    status: 'active'
  };

  if (tags && tags.length > 0) {
    // In MailerLite, tags can map to Groups.
    // For local ease, we pass them as a custom field or option
    payload.groups = tags;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'Accept': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`MailerLite API returned status ${response.status}: ${errText}`);
  }

  const data = await response.json();
  return {
    success: true,
    mode: 'live',
    provider: 'MailerLite',
    data,
    timestamp: new Date().toISOString()
  };
}

// Brevo (Sendinblue) API Integration
async function sendToBrevo(apiKey, email, name, tags, customFields, options) {
  // Brevo Create Contact API integration
  // Reference: https://developers.brevo.com/reference/createcontact
  const url = 'https://api.brevo.com/v3/contacts';
  const firstName = name.trim().split(' ')[0];
  const lastName = name.trim().split(' ').slice(1).join(' ') || '';

  const payload = {
    email,
    attributes: {
      FIRSTNAME: firstName,
      LASTNAME: lastName,
      ...customFields
    },
    updateEnabled: true
  };

  if (options.listIds) {
    payload.listIds = options.listIds;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': apiKey,
      'Accept': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok && response.status !== 204) {
    const errText = await response.text();
    throw new Error(`Brevo API returned status ${response.status}: ${errText}`);
  }

  const data = response.status === 204 ? { message: 'Updated' } : await response.json();
  return {
    success: true,
    mode: 'live',
    provider: 'Brevo',
    data,
    timestamp: new Date().toISOString()
  };
}
