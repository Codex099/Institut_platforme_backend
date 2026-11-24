"use client";

import React, { useState } from "react";
import { X, Award, CheckCircle2, ArrowLeft, RotateCcw } from "lucide-react";

interface LevelTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartEnrollment: () => void;
}

const QUESTIONS = [
  {
    id: 1,
    question: "Choose the correct sentence to introduce a proposal in a formal diplomatic meeting:",
    options: [
      "I wanna tell you guys what I think.",
      "We would like to formally table the following draft resolution for consideration.",
      "Look at this paper we did yesterday.",
      "We are making something good right now."
    ],
    correct: 1,
    weight: 20
  },
  {
    id: 2,
    question: "Complete the sentence : 'If we had received the confirmation earlier, we ________ the course.'",
    options: [
      "would start",
      "had started",
      "would have started",
      "will start"
    ],
    correct: 2,
    weight: 20
  },
  {
    id: 3,
    question: "Which connector indicates a contrast between two formal statements?",
    options: [
      "Furthermore",
      "Notwithstanding",
      "Consequently",
      "Similarly"
    ],
    correct: 1,
    weight: 20
  },
  {
    id: 4,
    question: "Choose the correct preposition: 'The international session begins ________ April 15th.'",
    options: [
      "in",
      "on",
      "at",
      "by"
    ],
    correct: 1,
    weight: 20
  },
  {
    id: 5,
    question: "Identify the meaning of 'Mitigate risks' in international management:",
    options: [
      "To ignore unexpected issues",
      "To make potential hazards less severe or impactful",
      "To double the project budget",
      "To postpone all activities indefinitely"
    ],
    correct: 1,
    weight: 20
  }
];

export const LevelTestModal: React.FC<LevelTestModalProps> = ({
  isOpen,
  onClose,
  onStartEnrollment,
}) => {
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);

  if (!isOpen) return null;

  const handleSelectOption = (optIndex: number) => {
    const updated = [...selectedAnswers];
    updated[currentQ] = optIndex;
    setSelectedAnswers(updated);
  };

  const handleNext = () => {
    if (currentQ < QUESTIONS.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      setShowResult(true);
    }
  };

  let totalScore = 0;
  QUESTIONS.forEach((q, idx) => {
    if (selectedAnswers[idx] === q.correct) {
      totalScore += q.weight;
    }
  });

  let recommendedLevel = "B1 (متوسط)";
  if (totalScore >= 80) recommendedLevel = "C1 / C2 (متقدم ودبلوماسي)";
  else if (totalScore >= 60) recommendedLevel = "B2 (فوق المتوسط)";
  else if (totalScore >= 40) recommendedLevel = "B1 (متوسط)";
  else recommendedLevel = "A1 / A2 (مبتدئ)";

  const restartQuiz = () => {
    setCurrentQ(0);
    setSelectedAnswers([]);
    setShowResult(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in" dir="rtl">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-purple-100 flex flex-col text-right">
        
        {/* شريط الرأس */}
        <div className="bg-[#2D0C4E] text-white px-6 py-4 flex items-center justify-between">
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2.5">
            <div>
              <h3 className="text-base sm:text-lg font-black">
                اختبار قياس وتحديد المستوى الأكاديمي
              </h3>
              <span className="text-[11px] text-amber-200 font-medium">
                معتمد وفق الإطار الأوروبي المشترك CEFR
              </span>
            </div>
            <Award className="w-5 h-5 text-[#F6CF57]" />
          </div>
        </div>

        {/* محتوى الاختبار */}
        <div className="p-6">
          {!showResult ? (
            <div>
              {/* شريط التقدم */}
              <div className="flex items-center justify-between text-xs font-bold text-gray-500 mb-2">
                <span>{Math.round(((currentQ + 1) / QUESTIONS.length) * 100)}%</span>
                <span>السؤال {currentQ + 1} من {QUESTIONS.length}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-gray-100 mb-6 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#2D0C4E] to-[#F6CF57] transition-all duration-300"
                  style={{ width: `${((currentQ + 1) / QUESTIONS.length) * 100}%` }}
                />
              </div>

              {/* نص السؤال */}
              <h4 className="text-sm sm:text-base font-black text-[#2D0C4E] mb-5 leading-relaxed text-left" dir="ltr">
                {QUESTIONS[currentQ].question}
              </h4>

              {/* الخيارات */}
              <div className="space-y-3 mb-6" dir="ltr">
                {QUESTIONS[currentQ].options.map((opt, i) => {
                  const isSelected = selectedAnswers[currentQ] === i;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleSelectOption(i)}
                      className={`w-full p-3.5 rounded-2xl border text-xs sm:text-sm font-medium text-left transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? "border-[#2D0C4E] bg-purple-50 text-[#2D0C4E] font-bold shadow-xs"
                          : "border-gray-200 hover:border-purple-200 text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mr-2 ${
                        isSelected ? "border-[#2D0C4E] bg-[#2D0C4E]" : "border-gray-300"
                      }`}>
                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* زر المتابعة */}
              <div className="flex justify-start">
                <button
                  type="button"
                  disabled={selectedAnswers[currentQ] === undefined}
                  onClick={handleNext}
                  className="px-6 py-2.5 rounded-full bg-[#F6CF57] hover:bg-[#E5B430] disabled:opacity-50 text-[#2D0C4E] font-black text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>{currentQ === QUESTIONS.length - 1 ? "عرض النتيجة" : "التالي"}</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* نتيجة التقييم */
            <div className="text-center py-4 space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  تقييم الكفاءة اللغوية الرقمي
                </span>
                <div className="text-4xl font-black text-[#2D0C4E] mb-2" dir="ltr">
                  {totalScore}%
                </div>
                <div className="inline-block px-4 py-1.5 rounded-full bg-amber-100 text-amber-900 font-extrabold text-sm border border-amber-300">
                  المستوى الموصى به: {recommendedLevel}
                </div>
              </div>

              <p className="text-xs text-gray-600 max-w-md mx-auto leading-relaxed font-medium">
                بناءً على إجاباتك، يوصي خبراؤنا بالالتحاق بالدورة التحضيرية المناسبة لمستواك في أحد فروعنا (الجزائر العاصمة، وهران، قسنطينة).
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    onClose();
                    onStartEnrollment();
                  }}
                  className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#2D0C4E] hover:bg-[#431475] text-white text-xs sm:text-sm font-bold shadow-md cursor-pointer"
                >
                  حجز مقعد في هذا المستوى الآن
                </button>
                <button
                  onClick={restartQuiz}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-full border border-gray-300 text-gray-700 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-gray-100 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة الاختبار</span>
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
