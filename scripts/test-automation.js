/**
 * Automated test script to verify Workflow A (Logistics & Waiver Sequence)
 * and Workflow D (Lead Magnet Nurture) end-to-end correctness.
 */

import { generateEmails, triggerESP } from '../src/lib/emailService.js';
import { EmailService } from '../src/lib/email_service.js';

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

  // Validate Lead Magnet Sequence of 3 Emails
  const { leadMagnetSequence } = generated;
  assert(leadMagnetSequence.length === 3, 'Workflow D generated exactly 3 emails in sequence.');
  
  // Lead Magnet Email 1 (case 4)
  assert(leadMagnetSequence[0].subject.includes('Your Free Guide'), 'Workflow D Email 1 subject correct.');
  assert(leadMagnetSequence[0].body.includes('👉 [Download the Personal Safety Guide PDF]'), 'Workflow D Email 1 contains PDF download.');
  
  // Lead Magnet Email 2 (case 5)
  assert(leadMagnetSequence[1].subject.includes('safety guide'), 'Workflow D Email 2 subject matches soft pitch.');
  assert(leadMagnetSequence[1].body.includes('Idaho Enhanced Concealed Carry for Women'), 'Workflow D Email 2 references class name.');
  assert(leadMagnetSequence[1].body.includes('https://www.meridianwomensdefense.com/classes/idaho-enhanced-concealed-carry-for-women/'), 'Workflow D Email 2 contains link to class detail page.');

  // Lead Magnet Email 3 (case 6)
  assert(leadMagnetSequence[2].subject.includes('range anxiety'), 'Workflow D Email 3 subject matches anxiety check.');
  assert(leadMagnetSequence[2].body.includes('zero-judgment, zero-ego'), 'Workflow D Email 3 references supportive environment.');
  assert(leadMagnetSequence[2].body.includes('https://www.meridianwomensdefense.com/classes/'), 'Workflow D Email 3 contains classes roster link.');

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

  console.log('\n--- Testing Lead Magnet Opt-In Triggers (Workflow D) ---');
  const mockLeadMagnetCK = await triggerESP({
    provider: 'convertkit',
    apiKey: '',
    email: 'sarah.jenkins@example.com',
    name: 'Sarah Jenkins',
    tags: ['Lead_Magnet_SafetyGuide']
  });
  assert(mockLeadMagnetCK.success === true, 'Mock ConvertKit Lead Magnet trigger returns success.');
  assert(mockLeadMagnetCK.mode === 'mock', 'Mock ConvertKit Lead Magnet trigger runs in mock mode.');
  assert(mockLeadMagnetCK.tags.includes('Lead_Magnet_SafetyGuide'), 'Mock ConvertKit Lead Magnet trigger tags subscriber as Lead_Magnet_SafetyGuide.');

  const mockLeadMagnetML = await triggerESP({
    provider: 'mailerlite',
    apiKey: '',
    email: 'sarah.jenkins@example.com',
    name: 'Sarah Jenkins',
    tags: ['Lead_Magnet_SafetyGuide']
  });
  assert(mockLeadMagnetML.success === true, 'Mock MailerLite Lead Magnet trigger returns success.');
  assert(mockLeadMagnetML.mode === 'mock', 'Mock MailerLite Lead Magnet trigger runs in mock mode.');
  assert(mockLeadMagnetML.tags.includes('Lead_Magnet_SafetyGuide'), 'Mock MailerLite Lead Magnet trigger tags subscriber as Lead_Magnet_SafetyGuide.');

  const mockLeadMagnetBR = await triggerESP({
    provider: 'brevo',
    apiKey: '',
    email: 'sarah.jenkins@example.com',
    name: 'Sarah Jenkins',
    tags: ['Lead_Magnet_SafetyGuide']
  });
  assert(mockLeadMagnetBR.success === true, 'Mock Brevo Lead Magnet trigger returns success.');
  assert(mockLeadMagnetBR.mode === 'mock', 'Mock Brevo Lead Magnet trigger runs in mock mode.');
  assert(mockLeadMagnetBR.tags.includes('Lead_Magnet_SafetyGuide'), 'Mock Brevo Lead Magnet trigger tags subscriber as Lead_Magnet_SafetyGuide.');

  // Test Case 3: Workflow B Trigger Simulation (Pre-Class Safety Brief)
  console.log('\n--- Testing Workflow B (Pre-Class Safety Brief) ---');
  
  const testService = new EmailService({ EMAIL_PROVIDER: 'mock' });
  
  // Register two students: one 3 days away, one 5 days away
  const today = new Date('2026-06-20T09:00:00Z');
  
  await testService.registerStudent(
    { email: 'active.student@example.com', first_name: 'Jane' },
    { date: 'June 23, 2026' } // 3 days from June 20
  );
  
  await testService.registerStudent(
    { email: 'future.student@example.com', first_name: 'Mary' },
    { date: 'June 25, 2026' } // 5 days from June 20
  );
  
  const briefResults = await testService.checkAndTriggerPreClassBriefs(today);
  
  assert(briefResults.success === true, 'checkAndTriggerPreClassBriefs returns success.');
  assert(briefResults.results.length === 1, 'Only student 3 days away is triggered.');
  assert(briefResults.results[0].email === 'active.student@example.com', 'Correct student email triggered.');
  assert(briefResults.results[0].triggered === true, 'Workflow B trigger flag set.');
  assert(briefResults.results[0].emailContent.subject === 'What to wear and what to expect (3 days until class!)', 'Workflow B triggered email subject matches.');

  // Verify other ESP providers for Workflow B
  const ckService = new EmailService({ EMAIL_PROVIDER: 'convertkit', CONVERTKIT_API_KEY: 'test' });
  const ckResult = await ckService.checkAndTriggerPreClassBriefs();
  assert(ckResult.success === true, 'ConvertKit checkAndTriggerPreClassBriefs returns success.');
  assert(ckResult.message.includes('convertkit'), 'ConvertKit message includes provider name.');

  const mlService = new EmailService({ EMAIL_PROVIDER: 'mailerlite', MAILERLITE_API_KEY: 'test' });
  const mlResult = await mlService.checkAndTriggerPreClassBriefs();
  assert(mlResult.success === true, 'MailerLite checkAndTriggerPreClassBriefs returns success.');
  assert(mlResult.message.includes('mailerlite'), 'MailerLite message includes provider name.');

  const brService = new EmailService({ EMAIL_PROVIDER: 'brevo', BREVO_API_KEY: 'test' });
  const brResult = await brService.checkAndTriggerPreClassBriefs();
  assert(brResult.success === true, 'Brevo checkAndTriggerPreClassBriefs returns success.');
  assert(brResult.message.includes('brevo'), 'Brevo message includes provider name.');

  // Test Case 4: Workflow C Trigger Simulation (Review Generation)
  console.log('\n--- Testing Workflow C (Review Generation Engine) ---');
  
  // Register Alice whose class was on June 19, 2026
  await testService.registerStudent(
    { email: 'past.student@example.com', first_name: 'Alice' },
    { date: 'June 19, 2026' } // 1 day ago from June 20
  );
  
  // Re-add Student_Active tag to Alice for the test
  const aliceSub = testService.mockDatabase.subscribers.find(s => s.email === 'past.student@example.com');
  if (aliceSub && !aliceSub.tags.includes('Student_Active')) {
    aliceSub.tags.push('Student_Active');
  }

  const reviewResults = await testService.checkAndTriggerReviewEmails(today);
  
  assert(reviewResults.success === true, 'checkAndTriggerReviewEmails returns success.');
  assert(reviewResults.results.length === 1, 'Only student 1 day post-class is triggered.');
  assert(reviewResults.results[0].email === 'past.student@example.com', 'Correct student email triggered for review.');
  assert(reviewResults.results[0].triggered === true, 'Workflow C trigger flag set.');
  assert(reviewResults.results[0].emailContent.subject === 'You did it! 🎉 (Plus, a quick favor...)', 'Workflow C triggered email subject matches.');
  
  // Alice should be moved to Alumni
  assert(!aliceSub.tags.includes('Student_Active'), 'Alice is no longer tagged as active.');
  assert(aliceSub.tags.includes('Student_Alumni'), 'Alice is tagged as alumni.');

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
