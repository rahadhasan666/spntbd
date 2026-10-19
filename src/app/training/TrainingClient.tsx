'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { TiltCard } from '@/components/ui/TiltCard';
import { CourseQuizModal } from './CourseQuizModal';
import { BookOpen, Clock, Award, ShieldCheck, CheckCircle2, ChevronRight } from 'lucide-react';

interface Lesson {
  id: string;
  order_index: number;
  title: string;
  content_markdown: string;
}

interface Question {
  id: string;
  question: string;
  options: string[];
}

interface Course {
  id: string;
  title: string;
  slug: string;
  summary: string;
  min_passing_score: number;
  category: string;
  estimated_hours: number;
  is_mandatory_safeguarding: boolean;
  lessons: Lesson[];
  quizzes: Question[];
}

interface Props {
  courses: Course[];
}

export function TrainingClient({ courses }: Props) {
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeQuizCourse, setActiveQuizCourse] = useState<Course | null>(null);

  return (
    <div className="space-y-12">
      {/* Course Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {courses.map((course) => (
          <TiltCard
            key={course.id}
            maxTilt={8}
            scaleHover={1.02}
            className={`p-6 flex flex-col justify-between space-y-6 bg-white border ${
              course.is_mandatory_safeguarding ? 'border-[#15803D]/40 ring-1 ring-[#15803D]/20' : 'border-[#CBD5E1]'
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant={course.is_mandatory_safeguarding ? 'success' : 'mint'}>
                  {course.category}
                </Badge>
                <span className="text-xs text-[#64748B] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  ~{course.estimated_hours} hrs
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-xl font-bold text-[#1E293B] leading-snug">{course.title}</h3>
                {course.is_mandatory_safeguarding && (
                  <span className="text-[11px] font-bold text-[#15803D] uppercase tracking-wider block">
                    ★ Mandatory Safeguarding Credential
                  </span>
                )}
              </div>

              <p className="text-xs text-[#475569] leading-relaxed">{course.summary}</p>

              <div className="space-y-1 pt-3 border-t border-[#F1F5F9] text-xs text-[#64748B]">
                <p>Lessons: <strong>{course.lessons?.length || 0} modules</strong></p>
                <p>Passing Threshold: <strong>{course.min_passing_score}%</strong></p>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={() => setSelectedCourse(course)}
              >
                <BookOpen className="w-3.5 h-3.5 mr-1" />
                Read Course Lessons
              </Button>
              {course.quizzes && course.quizzes.length > 0 && (
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => setActiveQuizCourse(course)}
                >
                  <Award className="w-3.5 h-3.5 mr-1" />
                  Take Certification Assessment
                </Button>
              )}
            </div>
          </TiltCard>
        ))}
      </div>

      {/* Selected Course Lessons Viewer */}
      {selectedCourse && (
        <div id="course-viewer" className="p-8 rounded-3xl bg-white border border-[#CBD5E1] shadow-lg space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
            <div>
              <span className="text-xs font-bold text-[#15803D] uppercase tracking-wider">Course Lessons</span>
              <h3 className="text-2xl font-bold text-[#1E293B]">{selectedCourse.title}</h3>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setSelectedCourse(null)}>
              Close Lessons
            </Button>
          </div>

          <div className="space-y-6">
            {selectedCourse.lessons?.map((les) => (
              <div key={les.id} className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                <span className="text-xs font-bold text-[#2563EB]">Module {les.order_index}</span>
                <h4 className="text-base font-bold text-[#1E293B]">{les.title}</h4>
                <div className="text-xs text-[#334155] leading-relaxed whitespace-pre-line">
                  {les.content_markdown}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-[#E2E8F0]">
            <span className="text-xs text-[#64748B]">Ready to certify your knowledge?</span>
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setActiveQuizCourse(selectedCourse);
                setSelectedCourse(null);
              }}
            >
              Start Certification Quiz
            </Button>
          </div>
        </div>
      )}

      {/* Quiz Modal */}
      {activeQuizCourse && (
        <CourseQuizModal
          courseId={activeQuizCourse.id}
          courseTitle={activeQuizCourse.title}
          minPassingScore={activeQuizCourse.min_passing_score}
          questions={activeQuizCourse.quizzes}
          onClose={() => setActiveQuizCourse(null)}
        />
      )}
    </div>
  );
}
