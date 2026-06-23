/**
 * Automated test script to verify Workflow A (Logistics & Waiver Sequence)
 * and Workflow D (Lead Magnet Nurture) end-to-end correctness.
 */

import { generateEmails, triggerESP } from '../src/lib/emailService.js';

let failedTestsCount = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`\x1b[32m[PASS]\x1b[0m ${message}`);
  } else {
    console.error(`\x1b[31m[FAIL]\x1b[0m ${message}`);
    failedTestsCount++;
  }
}

async function runTests() {
  console.log('--- STARTING MERIDIAN WOMEN\'S DEFENSE ACADEMY EMAIL AUTOMATION TEST SUITE ---');

  // Test Case 1: Template Generation & Token Replacement
  const testStudent = 'Sarah Jenkins';
  const testClassTitle = 'Idaho Enhanced Concealed Carry for Women';
  const testClassDate = 'Saturday, June 27, 2026';
  const testClassTime = '9:00 AM - 5:00 PM';
  
  const generated = generateEmails({
    studentName: testStudent,
    classTitle: testClassTitle,
    classDate: testClassDate,
    classTime: testClassTime
  });

  const { sequence, leadMagnet } = generated;

  // Verify we have all 3 emails for Workflow A
  assert(sequence.length === 3, 'Workflow A generated exactly 3 emails.');

  // Validate Email 1 (Confirmation & Logistics)
  const email1 = sequence[0];
  assert(email1.subject === 'You’re in! Important steps for your upcoming class...', 'Email 1 subject matches build plan.');
  assert(email1.body.includes('Hi Sarah,'), 'Email 1 greeting parses first name correctly.');
  assert(email1.body.includes(testClassTitle), 'Email 1 contains the correct class title.');
  assert(email1.body.includes(testClassDate), 'Email 1 contains the correct class date.');
  assert(email1.body.includes(testClassTime), 'Email 1 contains the correct class time.');
  assert(email1.body.includes('https://www.meridianwomensdefense.com/waiver/'), 'Email 1 contains a valid waiver link.');
  assert(email1.body.includes('123 E Main St, Meridian, ID'), 'Email 1 contains the correct classroom address.');

  // Validate Email 2 (Safety Prep & Dress Code)
  const email2 = sequence[1];
  assert(email2.subject === 'What to wear and what to expect (3 days until class!)', 'Email 2 subject matches build plan.');
  assert(email2.body.includes('Hi Sarah,'), 'Email 2 greeting parses first name correctly.');
  assert(email2.body.includes('No Low-Cut Shirts:'), 'Email 2 contains high-neck shirt requirement.');
  assert(email2.body.includes('Closed-Toe Shoes Only:'), 'Email 2 contains closed-toe shoe requirement.');
  assert(email2.body.includes('Bring a Baseball Cap / Brimmed Hat:'), 'Email 2 contains brimmed hat requirement.');
  assert(email2.body.includes('Hair Styling:'), 'Email 2 contains long hair tie requirement.');

  // Validate Email 3 (Celebration & Review Generation)
  const email3 = sequence[2];
  assert(email3.subject === 'You did it! 🎉 (Plus, a quick favor...)', 'Email 3 subject matches build plan.');
  assert(email3.body.includes('Hi Sarah,'), 'Email 3 greeting parses first name correctly.');
  assert(email3.body.includes('https://www.meridianwomensdefense.com/review/'), 'Email 3 contains a valid Google review link.');
  assert(email3.body.includes('moms, daughters, and professionals in the Treasure Valley'), 'Email 3 references Treasure Valley target demographics.');

  // Validate Lead Magnet Email (Workflow D)
  assert(leadMagnet.subject.includes('Your Free Guide'), 'Lead magnet email subject generated.');
  assert(leadMagnet.body.includes('Hi Sarah,'), 'Lead magnet greeting parses first name correctly.');
  assert(leadMagnet.body.includes('https://www.meridianwomensdefense.com/guide/beginners-guide-to-personal-safety.pdf'), 'Lead magnet email contains correct PDF guide download link.');

  // Test Case 2: ESP Integrations (Mock Mode)
  console.log('\n--- Testing ESP Integration Mock Triggers ---');
  
  const mockBookingTrigger = await triggerESP({
    provider: 'convertkit',
    apiKey: '', // Empty means mock mode
    email: 'sarah.jenkins@example.com',
    name: 'Sarah Jenkins',
    tags: ['Student_Active', 'Class_Enhanced_CCW'],
    customFields: {
      class_date: testClassDate,
      class_time: testClassTime
    }
  });

  assert(mockBookingTrigger.success === true, 'Mock ConvertKit trigger returns success.');
  assert(mockBookingTrigger.mode === 'mock', 'Mock ConvertKit trigger successfully runs in mock mode.');
  assert(mockBookingTrigger.tags.includes('Student_Active'), 'Mock ConvertKit trigger sets Student_Active tag.');
  assert(mockBookingTrigger.tags.includes('Class_Enhanced_CCW'), 'Mock ConvertKit trigger sets Class_Enhanced_CCW tag.');

  const mockMailerLiteTrigger = await triggerESP({
    provider: 'mailerlite',
    apiKey: '',
    email: 'sarah.jenkins@example.com',
    name: 'Sarah Jenkins',
    tags: ['Student_Active', 'Class_Enhanced_CCW'],
    customFields: {
      class_date: testClassDate
    }
  });
  assert(mockMailerLiteTrigger.success === true, 'Mock MailerLite trigger returns success.');
  assert(mockMailerLiteTrigger.mode === 'mock', 'Mock MailerLite trigger runs in mock mode.');

  const mockBrevoTrigger = await triggerESP({
    provider: 'brevo',
    apiKey: '',
    email: 'sarah.jenkins@example.com',
    name: 'Sarah Jenkins',
    options: {
      listIds: [2] // List 2 represents active students
    }
  });
  assert(mockBrevoTrigger.success === true, 'Mock Brevo trigger returns success.');
  assert(mockBrevoTrigger.mode === 'mock', 'Mock Brevo trigger runs in mock mode.');

  console.log('\n--- TEST SUITE SUMMARY ---');
  if (failedTestsCount === 0) {
    console.log('\x1b[32mALL TESTS PASSED SUCCESSFULLY! ✅\x1b[0m');
    process.exit(0);
  } else {
    console.error(`\x1b[31m${failedTestsCount} TEST(S) FAILED. ❌\x1b[0m`);
    process.exit(1);
  }
}

runTests();
