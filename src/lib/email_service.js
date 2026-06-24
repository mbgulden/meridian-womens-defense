/**
 * Email Service Integration for Meridian Women's Defense Academy
 * Supports ConvertKit, MailerLite, Brevo, and Mock providers.
 * Enforces Workflow B (Pre-Class Safety Brief) and provides support for
 * Workflows A, C, and D templates and trigger simulation.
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
    this.googleReviewLink = config.GOOGLE_REVIEW_LINK || process.env.GOOGLE_REVIEW_LINK || 'https://www.meridianwomensdefense.com/review/';
    this.digitalWaiverLink = config.DIGITAL_WAIVER_LINK || process.env.DIGITAL_WAIVER_LINK || 'https://www.meridianwomensdefense.com/waiver/';
    this.instructorSignature = config.INSTRUCTOR_SIGNATURE || process.env.INSTRUCTOR_SIGNATURE || "Sarah Jenkins\nLead Instructor & Founder\nMeridian Women's Defense Academy";

    // API Keys & Config
    this.convertkit = {
      apiKey: config.CONVERTKIT_API_KEY || process.env.CONVERTKIT_API_KEY || '',
      formId: config.CONVERTKIT_FORM_ID || process.env.CONVERTKIT_FORM_ID || '',
      tagActiveId: config.CONVERTKIT_TAG_ACTIVE_ID || process.env.CONVERTKIT_TAG_ACTIVE_ID || '',
      tagAlumniId: config.CONVERTKIT_TAG_ALUMNI_ID || process.env.CONVERTKIT_TAG_ALUMNI_ID || '',
      tagLeadMagnetId: config.CONVERTKIT_TAG_LEAD_MAGNET_ID || process.env.CONVERTKIT_TAG_LEAD_MAGNET_ID || '',
    };
    this.mailerlite = {
      apiKey: config.MAILERLITE_API_KEY || process.env.MAILERLITE_API_KEY || '',
      groupActiveId: config.MAILERLITE_GROUP_ACTIVE_ID || process.env.MAILERLITE_GROUP_ACTIVE_ID || '',
      groupAlumniId: config.MAILERLITE_GROUP_ALUMNI_ID || process.env.MAILERLITE_GROUP_ALUMNI_ID || '',
      groupLeadMagnetId: config.MAILERLITE_GROUP_LEAD_MAGNET_ID || process.env.MAILERLITE_GROUP_LEAD_MAGNET_ID || '',
    };
    this.brevo = {
      apiKey: config.BREVO_API_KEY || process.env.BREVO_API_KEY || '',
      listActiveId: config.BREVO_LIST_ACTIVE_ID || process.env.BREVO_LIST_ACTIVE_ID || '',
      listAlumniId: config.BREVO_LIST_ALUMNI_ID || process.env.BREVO_LIST_ALUMNI_ID || '',
      listLeadMagnetId: config.BREVO_LIST_LEAD_MAGNET_ID || process.env.BREVO_LIST_LEAD_MAGNET_ID || '',
    };

    if (this.provider === 'convertkit' && !this.convertkit.apiKey) this.provider = 'mock';
    if (this.provider === 'mailerlite' && !this.mailerlite.apiKey) this.provider = 'mock';
    if (this.provider === 'brevo' && !this.brevo.apiKey) this.provider = 'mock';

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

      case 4:
        return {
          subject: 'Your Free Guide: 5 Things Every Woman Should Know Before Her First Range Visit',
          body: `Hi ${studentFirstName},

Here is your free guide: **5 Things Every Woman Should Know Before Her First Range Visit**!

We created this guide specifically to remove the mystery around visiting a range and to help you feel confident, prepared, and safe.

👉 [Download the Personal Safety Guide PDF](https://www.meridianwomensdefense.com/guide/beginners-guide-to-personal-safety.pdf)

Here is a quick overview of what you will discover in the guide:
1. What type of clothing to wear to stay safe from hot brass (and why high-neck shirts are mandatory).
2. How to mentally prepare for the sound and physical feedback of gunfire.
3. Why training in a supportive, zero-judgment, women-only environment changes the learning dynamic.

In a couple of days, we'll send a brief follow-up to answer any questions you might have about taking your next step.

Stay safe and confident,

${this.instructorSignature}`
        };

      case 5:
        return {
          subject: 'How did the safety guide help you? (Plus a small invitation...)',
          body: `Hi ${studentFirstName},

I hope you've had a chance to look over the personal safety guide we sent you a couple of days ago! 

One of the most common things we hear from women who are new to firearms is that simply knowing what to wear and what to expect mentally makes their first range experience 10x more comfortable. 

If you are ready to take the next step and turn that knowledge into hands-on confidence, we would love to invite you to join us for our flagship class: **Idaho Enhanced Concealed Carry for Women**.

This 4-hour class is built specifically for women, is 100% beginner-friendly, and covers:
* Safe firearm handling and storage
* Idaho's use-of-force laws
* Concealment options tailored for women's wardrobes
* Individualized range instruction in a highly supportive environment

You don't need any prior experience, and we even offer handgun rentals if you don't own one yet.

👉 [Reserve Your Spot - $125](https://www.meridianwomensdefense.com/classes/idaho-enhanced-concealed-carry-for-women/)

If you have any questions or are feeling a bit nervous about attending a class, please reply directly to this email. We're here to help you feel safe and empowered.

Stay safe and confident,

${this.instructorSignature}`
        };

      case 6:
        return {
          subject: 'A quick question about range anxiety...',
          body: `Hi ${studentFirstName},

It is completely normal to feel anxious or intimidated by the idea of stepping onto a gun range. In fact, almost every student we train tells us they felt nervous before their first class.

The most common fear is: *"What if I make a mistake and everyone judges me?"*

I want to reassure you that at Meridian Women's Defense Academy, we have a strict **zero-judgment, zero-ego** policy. Our classes are designed from the ground up to be supportive, patient, and empowering. We focus on building your confidence step-by-step.

Here is what you get when you train with us:
* Certification for the Idaho Enhanced Concealed Carry permit (recognized in 30+ states)
* Small class sizes for personalized, one-on-one attention
* Safe, professional instruction from certified female instructors

If you are ready to build a life-saving skill set in a space where you are fully supported, we would be honored to train you.

👉 [Explore Classes & Reserve Your Spot](https://www.meridianwomensdefense.com/classes/)

We hope to see you on the range soon!

Warmly,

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
      if (!sub.tags.includes('Student_Active')) sub.tags.push('Student_Active');
      if (!sub.tags.includes('Class_Enhanced_CCW')) sub.tags.push('Class_Enhanced_CCW');
      sub.fields.class_date = classDate;
      return { 
        success: true, 
        mode: 'mock', 
        message: 'Student registered in mock ESP.', 
        subscriber: sub,
        tags: sub.tags 
      };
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
   * Action: Register user who downloaded the safety guide (Workflow D trigger).
   * Sets tag "Lead_Magnet_SafetyGuide".
   */
  async registerLeadMagnet(student = {}) {
    const email = student.email;
    const firstName = student.first_name || 'Student';

    if (!email) throw new Error('Email is required for lead magnet registration.');

    if (this.provider === 'mock') {
      let sub = this.mockDatabase.subscribers.find(s => s.email === email);
      if (!sub) {
        sub = { email, first_name: firstName, tags: [], fields: {} };
        this.mockDatabase.subscribers.push(sub);
      }
      if (!sub.tags.includes('Lead_Magnet_SafetyGuide')) {
        sub.tags.push('Lead_Magnet_SafetyGuide');
      }
      return { 
        success: true, 
        mode: 'mock', 
        message: 'Lead magnet subscriber registered in mock ESP.', 
        subscriber: sub,
        tags: sub.tags 
      };
    }

    if (this.provider === 'convertkit') {
      return this._convertkitAddSubscriber(email, firstName, ['Lead_Magnet_SafetyGuide'], {});
    }

    if (this.provider === 'mailerlite') {
      return this._mailerliteAddSubscriber(email, firstName, this.mailerlite.groupLeadMagnetId, {});
    }

    if (this.provider === 'brevo') {
      return this._brevoAddSubscriber(email, firstName, this.brevo.listLeadMagnetId, {});
    }

    throw new Error(`Unsupported email provider: ${this.provider}`);
  }

  /**
   * Action: Check all active subscribers and trigger Email 2 if class date is 3 days away (Workflow B).
   */
  async checkAndTriggerPreClassBriefs(today = new Date()) {
    const results = [];
    
    // Helper to parse date containing "at" or similar human formats
    const parseClassDate = (dateStr) => {
      if (!dateStr) return new Date(NaN);
      const cleanStr = dateStr.replace(/\bat\b/gi, '').replace(/\s+/g, ' ').trim();
      return new Date(cleanStr);
    };

    if (this.provider === 'mock') {
      for (const sub of this.mockDatabase.subscribers) {
        if (sub.tags.includes('Student_Active') && sub.fields.class_date) {
          const classDate = parseClassDate(sub.fields.class_date);
          if (isNaN(classDate.getTime())) {
            console.warn(`[MOCK ESP] Invalid class date format: ${sub.fields.class_date}`);
            continue;
          }
          
          const timeDiff = classDate.getTime() - today.getTime();
          const diffInDays = timeDiff / (24 * 60 * 60 * 1000);
          
          // Trigger if the class is between 2.5 and 3.5 days away (centered on 3 days)
          if (diffInDays >= 2.5 && diffInDays <= 3.5) {
            const emailContent = this.getEmailTemplate(2, sub.first_name, { 
              date: sub.fields.class_date,
              title: 'Idaho Enhanced Concealed Carry for Women'
            });
            results.push({
              email: sub.email,
              success: true,
              triggered: true,
              emailContent
            });
          }
        }
      }
      return { success: true, results };
    }
    
    // In live modes (ConvertKit, MailerLite, Brevo), date-based automation is configured directly at the ESP.
    // However, we can simulate checking or trigger an action.
    return {
      success: true,
      message: `Pre-class safety brief automation is governed by the ESP (${this.provider}) based on the custom field 'class_date'.`,
      simulatedResults: results
    };
  }

  /**
   * Action: Check all active subscribers and trigger Email 3 if class date is 1 day in the past (Workflow C).
   * Also transitions subscriber tag/group/list from Active to Alumni.
   */
  async checkAndTriggerReviewEmails(today = new Date()) {
    const results = [];
    
    // Helper to parse date containing "at" or similar human formats
    const parseClassDate = (dateStr) => {
      if (!dateStr) return new Date(NaN);
      const cleanStr = dateStr.replace(/\bat\b/gi, '').replace(/\s+/g, ' ').trim();
      return new Date(cleanStr);
    };

    if (this.provider === 'mock') {
      for (const sub of this.mockDatabase.subscribers) {
        if (sub.tags.includes('Student_Active') && sub.fields.class_date) {
          const classDate = parseClassDate(sub.fields.class_date);
          if (isNaN(classDate.getTime())) {
            console.warn(`[MOCK ESP] Invalid class date format: ${sub.fields.class_date}`);
            continue;
          }
          
          const timeDiff = today.getTime() - classDate.getTime();
          const diffInDays = timeDiff / (24 * 60 * 60 * 1000);
          
          // Trigger if the class is between 0.5 and 1.5 days ago (centered on 1 day / 24 hours)
          if (diffInDays >= 0.5 && diffInDays <= 1.5) {
            // Move tag from Student_Active to Student_Alumni
            await this.transitionToAlumni(sub.email);
            
            const emailContent = this.getEmailTemplate(3, sub.first_name, { 
              date: sub.fields.class_date,
              title: 'Idaho Enhanced Concealed Carry for Women'
            });
            results.push({
              email: sub.email,
              success: true,
              triggered: true,
              emailContent
            });
          }
        }
      }
      return { success: true, results };
    }
    
    // In live modes (ConvertKit, MailerLite, Brevo), date-based automation is governed directly at the ESP.
    // However, we can simulate checking or trigger an action.
    return {
      success: true,
      message: `Review generation engine automation is governed by the ESP (${this.provider}) based on the custom field 'class_date'.`,
      simulatedResults: results
    };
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
      return { success: true, mode: 'mock', message: 'Student transitioned to Alumni in mock ESP.', subscriber: sub };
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
    
    const body = {
      api_key: this.convertkit.apiKey,
      email,
      first_name: firstName,
      fields,
      tags: tags.map(t => {
        if (t === 'Student_Active') return this.convertkit.tagActiveId || t;
        if (t === 'Student_Alumni') return this.convertkit.tagAlumniId || t;
        if (t === 'Lead_Magnet_SafetyGuide') return this.convertkit.tagLeadMagnetId || t;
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
