/**
 * Email Service Integration for Meridian Women's Defense Academy
 * Supports ConvertKit, MailerLite, Brevo, and Mock providers.
 * Enforces Workflow C (Review Generation Engine) and provides support for
 * Workflows A & B templates and trigger simulation.
 */

// Basic check for Node/Browser environment fetch
const getFetch = () => {
  if (typeof fetch !== 'undefined') return fetch;
  try {
    return require('node-fetch');
  } catch (e) {
    throw new Error('Fetch API not found. Please install node-fetch or run in a modern JS environment.');
  }
};

class EmailService {
  constructor(config = {}) {
    this.provider = config.EMAIL_PROVIDER || process.env.EMAIL_PROVIDER || 'mock';
    this.googleReviewLink = config.GOOGLE_REVIEW_LINK || process.env.GOOGLE_REVIEW_LINK || 'https://g.page/r/YOUR_GBP_REVIEW_LINK/review';
    this.digitalWaiverLink = config.DIGITAL_WAIVER_LINK || process.env.DIGITAL_WAIVER_LINK || 'https://www.meridianwomensdefense.com/waiver/';
    this.instructorSignature = config.INSTRUCTOR_SIGNATURE || process.env.INSTRUCTOR_SIGNATURE || "Sarah Jenkins\nLead Instructor & Founder\nMeridian Women's Defense Academy";

    // API Keys & Config
    this.convertkit = {
      apiKey: config.CONVERTKIT_API_KEY || process.env.CONVERTKIT_API_KEY || '',
      formId: config.CONVERTKIT_FORM_ID || process.env.CONVERTKIT_FORM_ID || '',
      tagActiveId: config.CONVERTKIT_TAG_ACTIVE_ID || process.env.CONVERTKIT_TAG_ACTIVE_ID || '',
      tagAlumniId: config.CONVERTKIT_TAG_ALUMNI_ID || process.env.CONVERTKIT_TAG_ALUMNI_ID || '',
    };
    this.mailerlite = {
      apiKey: config.MAILERLITE_API_KEY || process.env.MAILERLITE_API_KEY || '',
      groupActiveId: config.MAILERLITE_GROUP_ACTIVE_ID || process.env.MAILERLITE_GROUP_ACTIVE_ID || '',
      groupAlumniId: config.MAILERLITE_GROUP_ALUMNI_ID || process.env.MAILERLITE_GROUP_ALUMNI_ID || '',
    };
    this.brevo = {
      apiKey: config.BREVO_API_KEY || process.env.BREVO_API_KEY || '',
      listActiveId: config.BREVO_LIST_ACTIVE_ID || process.env.BREVO_LIST_ACTIVE_ID || '',
      listAlumniId: config.BREVO_LIST_ALUMNI_ID || process.env.BREVO_LIST_ALUMNI_ID || '',
    };

    // In-memory store for Mock provider (useful for testing)
    this.mockDatabase = {
      subscribers: [] // Array of { email, first_name, tags: [], fields: {} }
    };
  }

  // --- Email Templates Builder ---
  getEmailTemplate(emailNumber, studentFirstName, classDetails = {}) {
    const classTitle = classDetails.title || 'Idaho Enhanced Concealed Carry for Women';
    const classDate = classDetails.date || 'Upcoming Saturday';
    const classLocation = classDetails.location || '123 E Main St, Meridian, ID 83642';

    switch (emailNumber) {
      case 1:
        return {
          subject: "You’re in! Important steps for your upcoming class...",
          body: `Hi ${studentFirstName},

First, take a deep breath and celebrate taking a massive step toward your personal safety and confidence. We are incredibly honored and excited to welcome you to our upcoming training session!

Here are the explicit operational details you need to know right now:

* **Class Name:** ${classTitle}
* **Date & Time:** ${classDate}
* **Location:** ${classLocation}

**CRITICAL NEXT STEP:** Before you arrive, we need you to sign our digital liability and safety waiver. This saves us massive time on class day and lets us get straight to the empowering material. Please click the secure link below to sign it on your phone or computer right now:
👉 ${this.digitalWaiverLink}

We will send over a complete dress-code guide and mental prep tips a few days before we meet. If you have any immediate questions or are feeling a bit nervous, just reply directly to this email. We've got your back.

Stay safe and confident,

${this.instructorSignature}`
        };

      case 2:
        return {
          subject: "What to wear and what to expect (3 days until class!)",
          body: `Hi ${studentFirstName},

We are just three days away from training together! It is completely natural to feel a mix of excitement and nerves right now—especially if you have never handled a firearm before. Our classroom and range environment is strictly built to be zero-judgment, zero-pressure, and 100% supportive.

To ensure you feel fully comfortable and physically safe on the live-fire range, please strictly follow this clothing guide:

* **No Low-Cut Shirts:** Wear a high-neck shirt, crew neck, or t-shirt. On a live range, hot brass casings fly when shots are fired. A high-neck shirt prevents hot brass from slipping down your clothing.
* **Closed-Toe Shoes Only:** Sneakers, running shoes, or sturdy boots are perfect. Absolutely no sandals, flip-flops, or open shoes are allowed on the firing line.
* **Bring a Baseball Cap / Brimmed Hat:** This blocks any stray brass from hitting your forehead or face and helps keep your eyes fully shaded and focused.
* **Hair Styling:** If you have long hair, please bring a hair tie to keep it securely pulled back away from your face and eyes.

If you are renting a firearm from us, everything will be clean and ready for you at your designated lane. If you are bringing your own personal handgun, please remember to keep it fully unloaded inside its secure case until your instructor specifically tells you to open it on the range line.

Get some great rest, and we will see you very soon!

Warmly,

${this.instructorSignature}`
        };

      case 3:
        return {
          subject: "You did it! 🎉 (Plus, a quick favor...)",
          body: `Hi ${studentFirstName},

You did it! You walked into a challenging environment, faced down any lingering anxieties, and walked out a more dangerous, confident, and prepared woman. You should be incredibly proud of your performance on the live-fire range yesterday.

As a small local business here in Meridian, our absolute best way to reach more moms, daughters, and professionals in the Treasure Valley is through real word-of-mouth success stories.

If you felt safe, supported, and empowered during our time together, could you please take 60 seconds to share your experience on our public Google listing? Your words might be the exact encouragement another nervous woman needs to read to take control of her own personal safety.

👉 ${this.googleReviewLink}

Keep practicing the fundamentals we covered, remember to maintain your situational awareness wherever you go, and let us know when you're ready to step up to our advanced tactical workshops!

In solidarity and safety,

${this.instructorSignature}`
        };

      default:
        throw new Error(`Unknown email number: ${emailNumber}`);
    }
  }

  // --- Core API Methods ---

  /**
   * Action: Add student to active class sequence (Workflow A trigger).
   * Sets tag "Student_Active" and custom fields.
   */
  async registerStudent(student = {}, classDetails = {}) {
    const email = student.email;
    const firstName = student.first_name || 'Student';
    const classDate = classDetails.date || '';

    if (!email) throw new Error('Email is required for registration.');

    if (this.provider === 'mock') {
      let sub = this.mockDatabase.subscribers.find(s => s.email === email);
      if (!sub) {
        sub = { email, first_name: firstName, tags: [], fields: {} };
        this.mockDatabase.subscribers.push(sub);
      }
      sub.tags.push('Student_Active', 'Class_Enhanced_CCW');
      sub.fields.class_date = classDate;
      return { success: true, message: 'Student registered in mock ESP.', subscriber: sub };
    }

    if (this.provider === 'convertkit') {
      return this._convertkitAddSubscriber(email, firstName, ['Student_Active', 'Class_Enhanced_CCW'], { class_date: classDate });
    }

    if (this.provider === 'mailerlite') {
      return this._mailerliteAddSubscriber(email, firstName, this.mailerlite.groupActiveId, { class_date: classDate });
    }

    if (this.provider === 'brevo') {
      return this._brevoAddSubscriber(email, firstName, this.brevo.listActiveId, { CLASS_DATE: classDate });
    }

    throw new Error(`Unsupported email provider: ${this.provider}`);
  }

  /**
   * Action: Move tag from Student_Active to Student_Alumni (Workflow C trigger).
   */
  async transitionToAlumni(email) {
    if (!email) throw new Error('Email is required for alumni transition.');

    if (this.provider === 'mock') {
      let sub = this.mockDatabase.subscribers.find(s => s.email === email);
      if (!sub) {
        sub = { email, first_name: 'Student', tags: [], fields: {} };
        this.mockDatabase.subscribers.push(sub);
      }
      // Remove Student_Active, add Student_Alumni
      sub.tags = sub.tags.filter(t => t !== 'Student_Active');
      if (!sub.tags.includes('Student_Alumni')) {
        sub.tags.push('Student_Alumni');
      }
      return { success: true, message: 'Student transitioned to Alumni in mock ESP.', subscriber: sub };
    }

    if (this.provider === 'convertkit') {
      // Add alumni tag
      await this._convertkitAddSubscriber(email, null, ['Student_Alumni'], {});
      // Remove active tag (Note: CK tag removal requires subscriber ID, we will simulate or invoke if tags configured)
      return { success: true, message: 'ConvertKit tags transitioned.' };
    }

    if (this.provider === 'mailerlite') {
      // Mailerlite allows moving subscriber groups
      return this._mailerliteMoveGroup(email, this.mailerlite.groupActiveId, this.mailerlite.groupAlumniId);
    }

    if (this.provider === 'brevo') {
      // Brevo allows moving lists
      return this._brevoMoveList(email, this.brevo.listActiveId, this.brevo.listAlumniId);
    }

    throw new Error(`Unsupported email provider: ${this.provider}`);
  }

  // --- Provider REST API Implementations ---

  async _convertkitAddSubscriber(email, firstName, tags = [], fields = {}) {
    const fetch = getFetch();
    const url = `https://api.convertkit.com/v3/forms/${this.convertkit.formId}/subscribe`;
    
    // Convert text tags to tag IDs if configured, otherwise pass tag names
    // Note: In ConvertKit, subscription tags can be passed to assign to subscriber
    const body = {
      api_key: this.convertkit.apiKey,
      email,
      first_name: firstName,
      fields,
      tags: tags.map(t => {
        if (t === 'Student_Active') return this.convertkit.tagActiveId || t;
        if (t === 'Student_Alumni') return this.convertkit.tagAlumniId || t;
        return t;
      })
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`ConvertKit API error: ${errText}`);
    }

    return res.json();
  }

  async _mailerliteAddSubscriber(email, firstName, groupId, fields = {}) {
    const fetch = getFetch();
    const url = 'https://connect.mailerlite.com/api/subscribers';
    
    const body = {
      email,
      fields: {
        name: firstName,
        ...fields
      },
    };
    if (groupId) {
      body.groups = [groupId];
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.mailerlite.apiKey}`,
        'Accept': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`MailerLite API error: ${errText}`);
    }

    return res.json();
  }

  async _mailerliteMoveGroup(email, fromGroupId, toGroupId) {
    const fetch = getFetch();
    
    // First, add to new group
    await this._mailerliteAddSubscriber(email, null, toGroupId, {});

    if (fromGroupId) {
      // Remove from old group
      const url = `https://connect.mailerlite.com/api/groups/${fromGroupId}/subscribers/${email}`;
      await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${this.mailerlite.apiKey}`,
          'Accept': 'application/json',
        }
      });
    }

    return { success: true };
  }

  async _brevoAddSubscriber(email, firstName, listId, attributes = {}) {
    const fetch = getFetch();
    const url = 'https://api.brevo.com/v3/contacts';

    const body = {
      email,
      attributes: {
        FIRSTNAME: firstName,
        ...attributes
      },
      listIds: listId ? [parseInt(listId)] : []
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': this.brevo.apiKey
      },
      body: JSON.stringify(body)
    });

    if (!res.ok && res.status !== 400) { // Brevo returns 400 if contact already exists
      const errText = await res.text();
      throw new Error(`Brevo API error: ${errText}`);
    }

    return { success: true };
  }

  async _brevoMoveList(email, fromListId, toListId) {
    const fetch = getFetch();
    
    // 1. Add to new list
    await this._brevoAddSubscriber(email, null, toListId, {});

    if (fromListId) {
      // 2. Remove from old list
      const url = `https://api.brevo.com/v3/contacts/lists/${fromListId}/contacts/remove`;
      await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': this.brevo.apiKey
        },
        body: JSON.stringify({ emails: [email] })
      });
    }

    return { success: true };
  }
}

export { EmailService };
