'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { CheckCircle2, Award, AlertCircle, X, ExternalLink } from 'lucide-react';

interface Question {
  id: string;
  question: string;
  options: string[];
}

interface Props {
  courseId: string;
  courseTitle: string;
  minPassingScore: number;
  questions: Question[];
  onClose: () => void;
}

export function CourseQuizModal({
  courseId,
  courseTitle,
  minPassingScore,
  questions,
  onClose,
}: Props) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Verify all questions answered
    if (Object.keys(answers).length < questions.length) {
      setErrorMsg(`Please answer all ${questions.length} questions before submitting.`);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/training/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          answers,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Quiz evaluation failed');
      }

      setResult(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error submitting assessment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto bg-white p-6 sm:p-8 space-y-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#94A3B8] hover:text-[#1E293B] p-1.5 rounded-lg"
          aria-label="Close assessment modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1 pr-8">
          <Badge variant="mint">Formal Knowledge Evaluation</Badge>
          <h3 className="text-xl font-bold text-[#1E293B]">{courseTitle}</h3>
          <p className="text-xs text-[#64748B]">
            Passing threshold: <strong>{minPassingScore}%</strong> correct answers required to earn certificate.
          </p>
        </div>

        {errorMsg && (
          <Alert variant="danger" title="Assessment Alert">
            {errorMsg}
          </Alert>
        )}

        {result ? (
          <div className="space-y-6 text-center py-4">
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
                result.passed ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FEF2F2] text-[#DC2626]'
              }`}
            >
              {result.passed ? <Award className="w-10 h-10" /> : <AlertCircle className="w-10 h-10" />}
            </div>

            <div className="space-y-2">
              <h4 className="text-2xl font-bold text-[#1E293B]">
                {result.passed ? 'Assessment Passed!' : 'Did Not Meet Passing Threshold'}
              </h4>
              <p className="text-sm text-[#475569]">
                Your Score: <strong className="text-base">{result.score}%</strong> ({result.correctCount} of{' '}
                {result.totalQuestions} correct)
              </p>
            </div>

            {result.passed && result.certificate && (
              <div className="p-4 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] space-y-2 text-left">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#15803D]">Official Verified Certificate</span>
                  <Badge variant="success">Active</Badge>
                </div>
                <p className="text-xs font-mono font-bold text-[#2563EB]">
                  Certificate Code: {result.certificate.certificate_code}
                </p>
                <p className="text-xs text-[#64748B]">
                  Valid Until: {result.certificate.expiry_date}
                </p>
              </div>
            )}

            <div className="flex justify-center gap-3 pt-2">
              {result.passed ? (
                <Link href="/dashboard">
                  <Button variant="primary">View Credential in Dashboard</Button>
                </Link>
              ) : (
                <Button
                  variant="primary"
                  onClick={() => {
                    setResult(null);
                    setAnswers({});
                  }}
                >
                  Retry Assessment
                </Button>
              )}
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-6">
              {questions.map((q, idx) => (
                <div key={q.id} className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                  <h4 className="text-sm font-bold text-[#1E293B]">
                    {idx + 1}. {q.question}
                  </h4>
                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => (
                      <label
                        key={optIdx}
                        className={`flex items-center gap-3 p-3 rounded-lg border text-xs cursor-pointer transition-all ${
                          answers[q.id] === optIdx
                            ? 'bg-[#DCFCE7]/40 border-[#15803D] text-[#166534] font-semibold'
                            : 'bg-white border-[#E2E8F0] text-[#334155] hover:bg-[#F1F5F9]'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`question_${q.id}`}
                          checked={answers[q.id] === optIdx}
                          onChange={() => handleSelectOption(q.id, optIdx)}
                          className="text-[#15803D] focus:ring-[#15803D]"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[#F1F5F9]">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={isSubmitting}>
                Submit Answers for Verification
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
