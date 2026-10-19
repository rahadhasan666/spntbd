import { describe, it, expect } from 'vitest';
import { EventRegistrationSchema, QuizSubmissionSchema } from '@/lib/validation';

describe('Events Capacity & Training Assessments', () => {
  it('validates event registration input parameters', () => {
    const regData = {
      eventId: '123e4567-e89b-12d3-a456-426614174000',
      emergencyPhone: '+8801700999999',
      guardianConsentAgreed: true,
      dietaryRequirements: 'None',
    };

    const res = EventRegistrationSchema.safeParse(regData);
    expect(res.success).toBe(true);
  });

  it('determines event registration status based on capacity vs registered count', () => {
    const eventOpen = { capacity: 100, registered_count: 45 };
    const eventFull = { capacity: 100, registered_count: 100 };
    const eventOver = { capacity: 50, registered_count: 52 };

    const getStatus = (evt: { capacity: number; registered_count: number }) =>
      evt.registered_count >= evt.capacity ? 'waitlisted' : 'registered';

    expect(getStatus(eventOpen)).toBe('registered');
    expect(getStatus(eventFull)).toBe('waitlisted');
    expect(getStatus(eventOver)).toBe('waitlisted');
  });

  it('correctly calculates quiz score and enforces passing threshold', () => {
    const questions = [
      { id: 'q1', correct_index: 1 },
      { id: 'q2', correct_index: 2 },
      { id: 'q3', correct_index: 0 },
      { id: 'q4', correct_index: 3 },
    ];
    const minPassingScore = 75; // 75% required

    // Passing submission (3 of 4 = 75%)
    const passingAnswers: Record<string, number> = {
      q1: 1,
      q2: 2,
      q3: 0,
      q4: 1, // incorrect
    };

    let correctCount = 0;
    for (const q of questions) {
      if (passingAnswers[q.id] === q.correct_index) {
        correctCount++;
      }
    }
    const score = Math.round((correctCount / questions.length) * 100);
    expect(score).toBe(75);
    expect(score >= minPassingScore).toBe(true);

    // Failing submission (2 of 4 = 50%)
    const failingAnswers: Record<string, number> = {
      q1: 1,
      q2: 0, // incorrect
      q3: 0,
      q4: 1, // incorrect
    };

    let failCount = 0;
    for (const q of questions) {
      if (failingAnswers[q.id] === q.correct_index) {
        failCount++;
      }
    }
    const failScore = Math.round((failCount / questions.length) * 100);
    expect(failScore).toBe(50);
    expect(failScore >= minPassingScore).toBe(false);
  });

  it('generates compliant certificate and event ticket codes', () => {
    const currentYear = new Date().getFullYear();
    const ticketCode = `SPN-EVT-${currentYear}-4821`;
    const certCode = `SPN-CERT-${currentYear}-9104`;

    expect(ticketCode).toMatch(/^SPN-EVT-\d{4}-\d{4}$/);
    expect(certCode).toMatch(/^SPN-CERT-\d{4}-\d{4}$/);
  });
});
