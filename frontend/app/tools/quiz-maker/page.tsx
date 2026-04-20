"use client";

import { type FormEvent, useState } from "react";
import { useToolStatus } from "@/hooks/useToolStatus";
import QuizMakerCard, { type QuizQuestion } from "@/components/tools/QuizMakerCard";

export default function QuizMakerPage() {
  const {
    status,
    adViews,
    setAdViews,
    setStatus,
    apiBaseUrl,
    loadingStatus,
  } = useToolStatus();
  
  const [working, setWorking] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);

  const THRESHOLD = 4;

  const handleQuizMaker = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setWorking(true);
    setQuestions([]);
    try {
      const topicText = String(formData.get("topic_text") ?? "");
      const questionCount = Number(formData.get("question_count") ?? 5);
      const response = await fetch(`${apiBaseUrl}/tools/quiz-maker`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          topic_text: topicText,
          question_count: questionCount,
        }),
      });
      if (!response.ok) throw new Error("Quiz generation failed");
      const payload = (await response.json()) as { questions: QuizQuestion[] };
      setQuestions(payload.questions);
    } catch (error) {
      console.error(error);
      alert("Quiz generation failed.");
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center sm:text-left">
          <p className="text-xs font-bold uppercase tracking-widest text-neon-purple animate-neon-pulse mb-2">
            Knowledge Synthesis Module
          </p>
          <h2 className="text-4xl font-black text-white sm:text-5xl">
            Quiz Maker
          </h2>
          <p className="mt-4 text-zinc-400 text-lg max-w-xl">
            Generate complex interactive quizzes from any topic using large language models.
          </p>
        </div>

        <div className="glass p-1 rounded-3xl border-white/5 shadow-2xl relative">
          <div className="absolute inset-0 rounded-3xl border border-neon-purple/20 pointer-events-none" />
          
          <div className="bg-zinc-900/50 rounded-[22px] overflow-hidden">
            <div className="p-8">
              {loadingStatus ? (
                <div className="h-64 flex items-center justify-center text-zinc-500 font-mono">
                  COMPUTATIONAL_SYNTHESIS_ACTIVE...
                </div>
              ) : (
                 <QuizMakerCard
                  onSubmit={handleQuizMaker}
                  disabled={working}
                  isWorking={working}
                  questions={questions}
                />
              )}
            </div>


          </div>
        </div>
      </div>


    </div>
  );
}
