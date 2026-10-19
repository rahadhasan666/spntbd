import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';
import { QuizSubmissionSchema } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: 'You must be logged in to submit training assessments' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = QuizSubmissionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid quiz submission', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { courseId, answers } = parsed.data;

    // Fetch course details
    const courseRes = await pool.query(
      `SELECT id, title, min_passing_score FROM courses WHERE id = $1`,
      [courseId]
    );

    if (courseRes.rows.length === 0) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const course = courseRes.rows[0];

    // Fetch actual quiz questions with correct answers
    const quizRes = await pool.query(
      `SELECT id, correct_index FROM quizzes WHERE course_id = $1`,
      [courseId]
    );

    if (quizRes.rows.length === 0) {
      return NextResponse.json({ error: 'No quiz questions registered for this course' }, { status: 400 });
    }

    const questions = quizRes.rows;
    let correctCount = 0;

    for (const q of questions) {
      const submittedAnswer = answers[q.id];
      if (submittedAnswer !== undefined && Number(submittedAnswer) === q.correct_index) {
        correctCount++;
      }
    }

    const scorePercentage = Math.round((correctCount / questions.length) * 100);
    const passed = scorePercentage >= course.min_passing_score;

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Update or insert enrollment
      await client.query(
        `INSERT INTO enrollments (user_id, course_id, status, quiz_score, completed_at)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (user_id, course_id) DO UPDATE SET
          status = EXCLUDED.status,
          quiz_score = EXCLUDED.quiz_score,
          completed_at = EXCLUDED.completed_at`,
        [
          session.userId,
          courseId,
          passed ? 'completed' : 'in_progress',
          scorePercentage,
          passed ? new Date() : null,
        ]
      );

      let certificateData = null;

      if (passed) {
        // Generate certificate code: SPN-CERT-YYYY-XXXX
        const certCode = `SPN-CERT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        const issueDate = new Date().toISOString().split('T')[0];
        const expiryDate = new Date();
        expiryDate.setFullYear(expiryDate.getFullYear() + 2);

        const certRes = await client.query(
          `INSERT INTO certificates (
            certificate_code, user_id, course_id, issue_date, expiry_date, verification_url
          ) VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING id, certificate_code, issue_date, expiry_date, verification_url`,
          [
            certCode,
            session.userId,
            courseId,
            issueDate,
            expiryDate.toISOString().split('T')[0],
            `https://spn.org/training/verify/${certCode}`,
          ]
        );

        certificateData = certRes.rows[0];

        // Notification
        await client.query(
          `INSERT INTO notifications (user_id, title, message, type)
           VALUES ($1, $2, $3, 'success')`,
          [
            session.userId,
            `Certification Earned: ${course.title}`,
            `Congratulations! You passed with ${scorePercentage}% and earned certificate ${certCode}.`,
          ]
        );
      }

      await client.query('COMMIT');

      return NextResponse.json({
        success: true,
        passed,
        score: scorePercentage,
        passingScore: course.min_passing_score,
        totalQuestions: questions.length,
        correctCount,
        certificate: certificateData,
        message: passed
          ? `Passed! You scored ${scorePercentage}% (required: ${course.min_passing_score}%). Official certificate issued.`
          : `Did not pass. You scored ${scorePercentage}%, but ${course.min_passing_score}% is required to earn certification. Please review the material and try again.`,
      });
    } catch (dbErr) {
      await client.query('ROLLBACK');
      throw dbErr;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('Quiz submission error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
