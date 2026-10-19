import { z } from 'zod';

export const RegisterSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(150),
  email: z.string().email('Please provide a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  phone: z.string().min(8, 'Please provide a valid phone number'),
  city: z.string().min(2, 'Please specify your city/district'),
  roleInterest: z.enum(['youth_member', 'volunteer', 'scout_leader', 'guardian']).default('youth_member'),
});

export const LoginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const MembershipApplicationSchema = z.object({
  categoryId: z.number().int().positive('Please select a membership category'),
  chapterId: z.string().uuid('Please select an active local chapter'),
  isMinor: z.boolean().default(false),
  guardianName: z.string().optional(),
  guardianEmail: z.string().email().optional().or(z.literal('')),
  guardianPhone: z.string().optional().or(z.literal('')),
  idDocumentType: z.enum(['birth_certificate', 'national_id', 'passport', 'student_id']),
  idDocumentNumber: z.string().min(4, 'Document identifier number is required'),
  medicalNotes: z.string().optional(),
  emergencyContactName: z.string().min(2, 'Emergency contact is required'),
  emergencyContactPhone: z.string().min(8, 'Emergency contact phone is required'),
  consentToPolicies: z.literal(true, {
    message: 'You must agree to the Scout Code of Conduct and Safeguarding Policy',
  }),
});

export const SafeguardingReportSchema = z.object({
  isAnonymous: z.boolean().default(false),
  reporterName: z.string().optional(),
  reporterEmail: z.string().email().optional().or(z.literal('')),
  reporterPhone: z.string().optional(),
  incidentType: z.enum([
    'child_protection',
    'harassment',
    'bullying',
    'safe_recruitment',
    'outdoor_safety',
    'financial_misconduct',
    'other',
  ]),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  detailedNarrative: z.string().min(20, 'Please provide sufficient factual detail regarding the incident'),
  incidentDate: z.string().optional(),
  incidentLocation: z.string().optional(),
  isEscalated: z.boolean().default(false),
  escalationReason: z.string().optional(),
  consentToInvestigation: z.literal(true, {
    message: 'You must confirm that this information is submitted in good faith',
  }),
});

export const EventRegistrationSchema = z.object({
  eventId: z.string().uuid(),
  emergencyPhone: z.string().min(8, 'Emergency phone number is required'),
  guardianConsentAgreed: z.boolean().optional(),
  dietaryRequirements: z.string().optional(),
});

export const QuizSubmissionSchema = z.object({
  courseId: z.string().uuid(),
  answers: z.record(z.string(), z.number()), // quizId -> selected option index
});

export const ContactSchema = z.object({
  fullName: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email is required'),
  subject: z.string().min(3, 'Subject is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

export const NewsletterSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  consentAgreed: z.literal(true, {
    message: 'You must consent to receiving scouting news updates',
  }),
});
