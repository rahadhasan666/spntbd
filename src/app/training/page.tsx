import React from 'react';
import pool from '@/lib/db';
import { TrainingClient } from './TrainingClient';
import { Badge } from '@/components/ui/Badge';
import { ShieldCheck, BookOpen, Award } from 'lucide-react';

export const metadata = {
  title: 'Training Center & Certifications',
  description: 'Online scouting curriculum, youth safeguarding modules, and verified digital certificates.',
};

async function getTrainingCourses() {
  try {
    const coursesRes = await pool.query(
      `SELECT id, title, slug, summary, min_passing_score, category, estimated_hours, is_mandatory_safeguarding
       FROM courses WHERE is_published = TRUE
       ORDER BY is_mandatory_safeguarding DESC, title ASC`
    );

    const courses = [];
    for (const c of coursesRes.rows) {
      const lessonsRes = await pool.query(
        `SELECT id, order_index, title, content_markdown
         FROM lessons WHERE course_id = $1 ORDER BY order_index ASC`,
        [c.id]
      );
      const quizzesRes = await pool.query(
        `SELECT id, question, options_json
         FROM quizzes WHERE course_id = $1 ORDER BY order_index ASC`,
        [c.id]
      );

      courses.push({
        ...c,
        lessons: lessonsRes.rows,
        quizzes: quizzesRes.rows.map((q) => ({
          id: q.id,
          question: q.question,
          options: q.options_json,
        })),
      });
    }

    return courses;
  } catch (err) {
    console.error('Error fetching courses:', err);
    return [];
  }
}

export default async function TrainingCenterPage() {
  const courses = await getTrainingCourses();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Educational Academy</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Scout Training Center & Certifications
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Complete self-paced scouting modules, pass comprehensive knowledge assessments, and earn verifiable
          digital credentials. Credentials require achieving the minimum passing score on server-evaluated quizzes.
        </p>
      </div>

      <TrainingClient courses={courses} />
    </div>
  );
}
