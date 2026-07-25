'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { Loader, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export function LessonCard({ lesson, onComplete }: { lesson: any; onComplete?: () => void }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [questions, setQuestions] = useState<any[]>([]);

  const handleStartQuiz = async () => {
    setLoading(true);
    try {
      const response = await apiClient.getLesson(lesson.id);
      if (!response.questions || response.questions.length === 0) {
        toast.error('Quiz not available for this lesson yet. Please try another lesson.');
        return;
      }
      setQuestions(response.questions);
      setShowQuiz(true);
      setAnswers(new Array(response.questions.length).fill(-1));
    } catch (error) {
      toast.error('Failed to load quiz');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answerIndex;
    setAnswers(newAnswers);
  };

  const handleSubmitQuiz = async () => {
    let score = 0;
    questions.forEach((q: any, index: number) => {
      if (answers[index] === q.correct_answer) {
        score += 100 / questions.length;
      }
    });

    setQuizScore(Math.round(score));
    setQuizCompleted(true);

    // Submit to backend
    try {
      await apiClient.completeLesson(lesson.id, Math.round(score));
      toast.success(`Quiz completed! Score: ${Math.round(score)}%`);
      if (onComplete) onComplete();
    } catch (error) {
      toast.error('Failed to save quiz result');
    }
  };

  if (quizCompleted) {
    return (
      <div className="surface-card p-6 text-center">
        <Check className="mx-auto text-green-600 mb-4" size={48} />
        <h3 className="text-xl font-semibold mb-2">{lesson.title}</h3>
        <p className="text-3xl font-bold text-indigo-600 mb-4">{quizScore}%</p>
        {quizScore === 100 && <p className="text-green-600 font-semibold">Perfect Score! 🎉</p>}
        {quizScore >= 80 && quizScore < 100 && <p className="text-blue-600">Great Job!</p>}
        {quizScore < 80 && <p className="text-slate-600">Good effort! Try again for a better score.</p>}
      </div>
    );
  }

  if (showQuiz && questions.length > 0) {
    const question = questions[currentQuestion];
    return (
      <div className="surface-card p-6">
        <h3 className="text-lg font-semibold mb-4">
          Question {currentQuestion + 1} of {questions.length}
        </h3>
        <p className="text-base mb-4 font-medium">{question.question}</p>

        <div className="space-y-2 mb-6">
          {question.options.map((option: string, index: number) => (
            <button
              key={index}
              onClick={() => handleAnswerSelect(index)}
              className={`w-full text-left px-4 py-3 rounded-lg border-2 transition ${
                answers[currentQuestion] === index
                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900'
                  : 'border-slate-300 dark:border-slate-600 hover:border-indigo-400'
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
            disabled={currentQuestion === 0}
            className="px-4 py-2 bg-slate-300 dark:bg-slate-600 rounded-lg disabled:opacity-50"
          >
            Previous
          </button>

          {currentQuestion < questions.length - 1 ? (
            <button
              onClick={() => setCurrentQuestion(currentQuestion + 1)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmitQuiz}
              className="px-4 py-2 bg-green-600 text-white rounded-lg"
            >
              Submit Quiz
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="surface-card p-6 hover:-translate-y-0.5 transition-transform">
      <div className="mb-4">
        <span className="inline-block px-3 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded-full text-sm">
          {lesson.category}
        </span>
      </div>
      <h3 className="text-lg font-semibold mb-2">{lesson.title}</h3>
      <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">{lesson.description || 'Short lesson to build your financial basics.'}</p>
      <p className="text-xs text-slate-500 mb-4">{lesson.duration_minutes || 3} min read</p>
      <p className="text-sm mb-4 text-slate-700 dark:text-slate-300">{lesson.content || 'Open this lesson to read and take the quiz.'}</p>
      <button
        onClick={handleStartQuiz}
        disabled={loading}
        className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-slate-400"
      >
        {loading ? <Loader className="inline animate-spin mr-2" size={16} /> : 'Start Quiz'}
      </button>
    </div>
  );
}
