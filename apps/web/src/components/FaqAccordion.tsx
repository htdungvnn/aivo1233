import { useState } from 'react'

const FAQS = [
  {
    question: '1. What is AIVO?',
    answer:
      'AIVO is an AI-powered personal fitness and nutrition coach that helps you plan workouts, track form, and log meals in one place.',
  },
  {
    question: '2. How does AI workout coaching work?',
    answer:
      "Using your phone's camera, AIVO detects body keypoints in real time to guide your posture and track your workout progress.",
  },
  {
    question: '3. Can AIVO count workout repetitions?',
    answer:
      'Yes. AIVO automatically counts repetitions for supported exercises so you can stay focused on your form.',
  },
  {
    question: '4. How accurate is AI food analysis?',
    answer:
      'AI food estimates are approximate and intended as a convenient starting point. You can review and adjust portions or ingredients before saving.',
  },
  {
    question: '5. Do I need gym equipment?',
    answer:
      'No. AIVO adapts to your environment, whether you are training at home with bodyweight or at a full gym.',
  },
  {
    question: '6. Can I customize my fitness plan?',
    answer:
      'Yes. You can adjust your schedule, preferred workout days, and fitness goals at any time.',
  },
  {
    question: '7. Is AIVO a medical application?',
    answer:
      'No. AIVO is a general fitness and nutrition wellness companion and is not a medical application.',
  },
  {
    question: '8. How is my camera used?',
    answer:
      'Camera-based movement analysis is designed to work on-device to provide real-time rep counting and form feedback.',
  },
]

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <div className="space-y-4" id="faq-accordion">
      {FAQS.map((faq, index) => {
        const expanded = openIndex === index
        return (
          <div key={faq.question} className="bg-[#1a1c1f] rounded-xl border border-white/10 overflow-hidden">
            <button
              aria-expanded={expanded}
              className="faq-toggle w-full flex items-center justify-between p-5 text-left font-label-lg text-label-lg text-white"
              onClick={() => setOpenIndex(expanded ? null : index)}
              type="button"
            >
              <span>{faq.question}</span>
              <span
                className={`material-symbols-outlined transition-transform duration-200 ${
                  expanded ? 'rotate-180 text-[#ff6b00]' : 'text-[#9ca3af]'
                }`}
              >
                expand_more
              </span>
            </button>
            {expanded && (
              <div className="faq-content px-5 pb-5 font-body-sm text-body-sm text-[#9ca3af]">
                {faq.answer}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
