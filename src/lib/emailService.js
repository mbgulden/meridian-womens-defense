import { EmailService } from './email_service.js';

export const DEFAULT_WAIVER_LINK = 'https://www.meridianwomensdefense.com/waiver/';
export const DEFAULT_REVIEW_LINK = 'https://www.meridianwomensdefense.com/review/';
export const DEFAULT_LOCATION = '123 E Main St, Meridian, ID 83642';
export const DEFAULT_SIGNATURE = 'Sarah Jenkins, Founder & Lead Instructor\nMeridian Women\'s Defense Academy';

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
  const service = new EmailService({
    GOOGLE_REVIEW_LINK: reviewLink,
    DIGITAL_WAIVER_LINK: waiverLink,
    INSTRUCTOR_SIGNATURE: signature
  });
  
  const firstName = studentName ? studentName.trim().split(' ')[0] : 'there';
  const classDetails = {
    title: classTitle,
    date: `${classDate} at ${classTime}`,
    location: classLocation
  };
  
  return {
    sequence: [
      service.getEmailTemplate(1, firstName, classDetails),
      service.getEmailTemplate(2, firstName, classDetails),
      service.getEmailTemplate(3, firstName, classDetails)
    ],
    leadMagnet: service.getEmailTemplate(4, firstName, classDetails)
  };
}

export async function triggerESP({
  provider,
  apiKey,
  email,
  name,
  tags = [],
  customFields = {},
  options = {}
}) {
  const service = new EmailService({
    EMAIL_PROVIDER: provider || 'mock',
    CONVERTKIT_API_KEY: apiKey,
    MAILERLITE_API_KEY: apiKey,
    BREVO_API_KEY: apiKey,
    CONVERTKIT_FORM_ID: options.formId,
    MAILERLITE_GROUP_ACTIVE_ID: options.groupId || tags[0],
    BREVO_LIST_ACTIVE_ID: options.listIds ? options.listIds[0] : null
  });
  
  const student = { email, first_name: name };
  const classDetails = { date: customFields.class_date };
  
  if (tags.includes('Student_Alumni')) {
    return service.transitionToAlumni(email);
  } else {
    return service.registerStudent(student, classDetails);
  }
}
