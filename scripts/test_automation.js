/**
 * Test Automation Suite for Meridian Women's Defense Academy
 * Simulates Workflow C (The Review Generation Engine) and validates templates.
 */

import { EmailService } from '../src/lib/email_service.js';

async function runTests() {
  console.log("=== Running Email Automation Integration & Template Tests ===");

  const service = new EmailService({
    EMAIL_PROVIDER: 'mock',
    GOOGLE_REVIEW_LINK: 'https://g.page/r/YOUR_GBP_REVIEW_LINK/review',
    DIGITAL_WAIVER_LINK: 'https://www.meridianwomensdefense.com/waiver/',
    INSTRUCTOR_SIGNATURE: "Sarah Jenkins\nLead Instructor & Founder\nMeridian Women's Defense Academy"
  });

  const student = {
    first_name: 'Jane',
    email: 'jane@example.com'
  };

  const classDetails = {
    title: 'Idaho Enhanced Concealed Carry for Women',
    date: 'Saturday, July 11, 2026 at 9:00 AM',
    location: '1200 N. Main St, Suite 100, Meridian, ID 83642'
  };

  let passed = true;

  // Helper to assert
  const assert = (condition, message) => {
    if (!condition) {
      console.error(`❌ FAIL: ${message}`);
      passed = false;
    } else {
      console.log(`✅ PASS: ${message}`);
    }
  };

  // --- Test 1: Student Registration (Workflow A Trigger) ---
  console.log("\n--- Testing Workflow A: Student Registration Trigger ---");
  try {
    const res = await service.registerStudent(student, classDetails);
    assert(res.success, "Registration method returns success: true");
    const sub = service.mockDatabase.subscribers.find(s => s.email === student.email);
    assert(sub !== undefined, "Subscriber was added to the subscriber database");
    assert(sub.tags.includes('Student_Active'), "Subscriber was tagged 'Student_Active'");
    assert(sub.tags.includes('Class_Enhanced_CCW'), "Subscriber was tagged 'Class_Enhanced_CCW'");
    assert(sub.fields.class_date === classDetails.date, "Subscriber custom field class_date was populated correctly");
  } catch (err) {
    assert(false, `Registration failed with error: ${err.message}`);
  }

  // --- Test 2: Template Rendering (Subject & Body Content Matches Build Plan) ---
  console.log("\n--- Testing Template Renderings & Placeholder Replacements ---");
  
  // Email 1
  const email1 = service.getEmailTemplate(1, student.first_name, classDetails);
  assert(
    email1.subject === "You’re in! Important steps for your upcoming class...",
    "Email 1 subject matches build plan exactly"
  );
  assert(
    email1.body.includes(student.first_name),
    "Email 1 body successfully replaces student's first name placeholder"
  );
  assert(
    email1.body.includes(classDetails.title),
    "Email 1 body successfully replaces class title placeholder"
  );
  assert(
    email1.body.includes(classDetails.date),
    "Email 1 body successfully replaces class date/time placeholder"
  );
  assert(
    email1.body.includes(service.digitalWaiverLink),
    "Email 1 body successfully replaces digital waiver link placeholder"
  );

  // Email 2
  const email2 = service.getEmailTemplate(2, student.first_name, classDetails);
  assert(
    email2.subject === "What to wear and what to expect (3 days until class!)",
    "Email 2 subject matches build plan exactly"
  );
  assert(
    email2.body.includes("No Low-Cut Shirts") && email2.body.includes("Closed-Toe Shoes Only"),
    "Email 2 body includes safety clothing guidelines and dress code"
  );

  // Email 3
  const email3 = service.getEmailTemplate(3, student.first_name, classDetails);
  assert(
    email3.subject === "You did it! 🎉 (Plus, a quick favor...)",
    "Email 3 subject matches build plan exactly"
  );
  assert(
    email3.body.includes("share your experience on our public Google listing"),
    "Email 3 body requests local Google review"
  );
  assert(
    email3.body.includes(service.googleReviewLink),
    "Email 3 body includes the correct Google Review link"
  );

  // --- Test 3: Alumni Transition (Workflow C Trigger) ---
  console.log("\n--- Testing Workflow C: Review Generation Trigger (Active -> Alumni) ---");
  try {
    const res = await service.transitionToAlumni(student.email);
    assert(res.success, "Transition to alumni method returns success: true");
    const sub = service.mockDatabase.subscribers.find(s => s.email === student.email);
    assert(!sub.tags.includes('Student_Active'), "Active tag 'Student_Active' was removed from the subscriber");
    assert(sub.tags.includes('Student_Alumni'), "Alumni tag 'Student_Alumni' was added to the subscriber");
    
    // Simulate post-class review email trigger verification
    console.log("\n--- Simulating Email 3 Delivery (Workflow C) ---");
    const triggerEmail = service.getEmailTemplate(3, sub.first_name, classDetails);
    console.log(`Sending Email 3 to: ${sub.email}`);
    console.log(`Subject: ${triggerEmail.subject}`);
    console.log("Body Snippet:\n" + triggerEmail.body.split('\n').slice(0, 5).join('\n'));
    assert(triggerEmail.body.includes(service.googleReviewLink), "Google review link is successfully embedded in Email 3");
  } catch (err) {
    assert(false, `Alumni transition failed with error: ${err.message}`);
  }

  console.log("\n========================================================");
  if (passed) {
    console.log("🎉 ALL TESTS PASSED SUCCESSFULLY! Integration verified.");
    process.exit(0);
  } else {
    console.error("❌ SOME TESTS FAILED. Please review the output above.");
    process.exit(1);
  }
}

runTests();
