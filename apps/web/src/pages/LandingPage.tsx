import { Link } from '../components/Button'
import { FaqAccordion } from '../components/FaqAccordion'
import { MainLayout } from '../layouts/MainLayout'
import '../styles/landing.css'

const FEATURE_CARDS = [
  {
    icon: 'calendar_month',
    title: 'Personalized Fitness Plans',
    description:
      'Adaptive weekly workout schedules built around your fitness level, available time, and personal goals.',
    footer: (
      <div className="rounded-lg bg-[#111317] border border-white/5 p-3 space-y-2">
        <div className="flex items-center justify-between font-label-sm text-label-sm text-[#9ca3af]">
          <span>Mon • Strength</span>
          <span className="text-[#ffb693]">Done</span>
        </div>
        <div className="flex items-center justify-between font-label-sm text-label-sm text-white">
          <span>Wed • Mobility</span>
          <span className="text-[#ff6b00]">Today</span>
        </div>
      </div>
    ),
  },
  {
    icon: 'videocam',
    title: 'Real-Time AI Workout Coach',
    description:
      'Camera-based pose tracking counts repetitions automatically and provides live form guidance.',
    footer: (
      <div className="rounded-lg bg-[#111317] border border-white/5 p-3 flex items-center justify-between">
        <span className="font-label-sm text-label-sm text-white">Rep Counter</span>
        <span className="px-2.5 py-1 rounded-full bg-[#ff6b00]/20 text-[#ff6b00] font-label-sm text-label-sm">
          08 / 12
        </span>
      </div>
    ),
  },
  {
    icon: 'photo_camera',
    title: 'Smarter Nutrition Tracking',
    description:
      'Snap a photo of your meal to get instant AI-estimated calories and macronutrient breakdowns.',
    footer: (
      <div className="rounded-lg bg-[#111317] border border-white/5 p-3 flex items-center justify-between">
        <span className="font-label-sm text-label-sm text-white">Meal Scan</span>
        <span className="font-label-sm text-label-sm text-[#ffb693]">~550 kcal</span>
      </div>
    ),
  },
  {
    icon: 'monitoring',
    title: 'Understand Your Progress',
    description:
      'Visualize your consistency, weight trends, and daily activity completion in one clear dashboard.',
    footer: (
      <div className="rounded-lg bg-[#111317] border border-white/5 p-3 flex items-center gap-2">
        <div className="flex-1 h-2 rounded-full bg-[#282a2d] overflow-hidden">
          <div className="h-full w-3/4 rounded-full bg-[#ff6b00]" />
        </div>
        <span className="font-label-sm text-label-sm text-white">75%</span>
      </div>
    ),
  },
]

const STEPS = [
  {
    title: 'Create Your Profile',
    description: 'Share your goals, fitness level, and preferences in minutes.',
  },
  {
    title: 'Get Your AI Plan',
    description: 'Receive a tailored workout and nutrition routine built around your day.',
  },
  {
    title: 'Train & Track',
    description: 'Follow guided workouts with live rep counting and log meals with a photo.',
  },
  {
    title: 'Review & Improve',
    description: 'Track your trends and let AIVO refine your plan as you progress.',
  },
]

const COACH_BULLETS = [
  {
    title: 'Camera-based pose tracking',
    description: 'Real-time skeletal keypoint detection during your sets.',
  },
  {
    title: 'Automatic rep counting',
    description: 'Focus on your movement while AIVO counts every repetition.',
  },
  {
    title: 'Exercise form guidance',
    description: 'Clear visual and audio cues to help you maintain proper posture.',
  },
  {
    title: 'Workout summaries & voice controls',
    description: 'Hands-free camera and voice controls with instant post-session recaps.',
  },
]

const NUTRITION_BULLETS = [
  'Photo-based meal logging',
  'Calorie estimates & macronutrient tracking',
  'Personalized meal plans & daily nutrition overview',
]

const MEAL_FLOW = [
  { label: 'Food photo', variant: 'default' },
  { label: 'AI analysis', variant: 'accent' },
  { label: 'Estimated nutrition', variant: 'default' },
  { label: 'User confirmation', variant: 'default' },
  { label: 'Meal log', variant: 'solid' },
] as const

const TRUST_CARDS = [
  {
    icon: 'privacy_tip',
    title: 'User Control',
    description: 'Review and manage your personal fitness and nutrition information at any time.',
  },
  {
    icon: 'videocam',
    title: 'Camera Privacy',
    description: 'Camera-based coaching is designed around on-device pose analysis.',
  },
  {
    icon: 'verified_user',
    title: 'Transparent AI',
    description: 'Nutrition estimates can be reviewed and corrected before saving to your log.',
  },
]

const DAILY_PLAN = [
  { time: '07:00', title: 'Breakfast', icon: 'restaurant', status: 'Completed', action: 'View', active: false },
  { time: '09:00', title: 'Workout', icon: 'fitness_center', status: 'Completed', action: 'Summary', active: false },
  { time: '12:00', title: 'Lunch', icon: 'restaurant', status: 'Pending', action: 'Log Meal', active: true },
  { time: '18:00', title: 'Walking', icon: 'directions_walk', status: 'Pending', action: 'Start', active: true },
]

function FlowConnectors() {
  return (
    <>
      {[25, 50, 75].map((left) => (
        <div
          key={left}
          aria-hidden="true"
          className="hidden lg:flex items-center justify-center pointer-events-none absolute top-1/2 z-20"
          style={{ left: `${left}%`, transform: 'translate(-50%, -50%)' }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#ff6b00]/70" />
          <span className="w-3 h-[2px] bg-[#ff6b00]/40" />
          <span className="material-symbols-outlined text-[#ff6b00]" style={{ fontSize: 14 }}>
            arrow_forward
          </span>
        </div>
      ))}
    </>
  )
}

function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-16 pb-24 lg:pt-24 lg:pb-32">
      <img
        alt="Hero background"
        className="absolute inset-0 w-full h-full object-cover blur-sm opacity-40 pointer-events-none"
        src="/assets/coach-workout.jpg"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#111317]/70 via-[#111317]/60 to-[#111317] pointer-events-none" />
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#ff6b00]/15 blur-3xl" />
        <div className="absolute top-1/2 -left-24 w-80 h-80 rounded-full bg-[#ff6b00]/10 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center z-10">
        <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ff6b00]/15 border border-[#ff6b00]/30 text-[#ff6b00] font-label-sm text-label-sm">
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
              auto_awesome
            </span>
            <span>AI-Powered Fitness &amp; Nutrition</span>
          </div>
          <h1 className="font-display-lg-mobile text-display-lg-mobile lg:font-display-lg lg:text-display-lg text-white">
            Your Personal AI Fitness Coach. Built Around You.
          </h1>
          <p className="font-body-lg text-body-lg text-[#9ca3af] max-w-xl mx-auto lg:mx-0">
            Train smarter, eat better, and understand your progress with personalized AI coaching.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
            <Link
              to="/#cta"
              className="w-full sm:w-auto gap-2 px-7 py-3.5 rounded-full"
              variant="primary"
            >
              <span>Get Started</span>
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                arrow_forward
              </span>
            </Link>
            <Link to="/#features" className="w-full sm:w-auto px-7 py-3.5 rounded-full" variant="dark">
              Explore Features
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 relative flex justify-center items-center min-h-[480px] sm:min-h-[540px]">
          <div className="hidden sm:block absolute left-0 lg:-left-4 top-12 w-56 rounded-xl bg-[#0c0e11] p-3 ambient-shadow border border-white/10 -rotate-6 z-10">
            <div className="rounded-lg bg-[#1a1c1f] p-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm text-[#9ca3af]">Health Dashboard</span>
                <span className="material-symbols-outlined text-[#ff6b00]" style={{ fontSize: 18 }}>
                  monitoring
                </span>
              </div>
              <div className="bg-[#0c0e11] rounded-lg p-3 space-y-1.5 border border-white/5">
                <span className="font-label-sm text-label-sm text-[#9ca3af]">Daily Activity</span>
                <div className="font-headline-md text-headline-md text-white">84%</div>
                <div className="w-full h-2 rounded-full bg-[#282a2d] overflow-hidden">
                  <div className="h-full w-4/5 rounded-full bg-[#ff6b00]" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-[#0c0e11] rounded-lg p-2.5 border border-white/5">
                  <span className="font-label-sm text-label-sm text-[#9ca3af] block">Active</span>
                  <span className="font-headline-sm text-headline-sm text-white">42m</span>
                </div>
                <div className="bg-[#0c0e11] rounded-lg p-2.5 border border-white/5">
                  <span className="font-label-sm text-label-sm text-[#9ca3af] block">Goal</span>
                  <span className="font-headline-sm text-headline-sm text-[#ff6b00]">On Track</span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-20 w-64 sm:w-72 rounded-xl bg-[#0c0e11] p-3 ambient-shadow-lg border border-white/15">
            <div className="relative rounded-lg overflow-hidden bg-[#111317] aspect-[9/16] flex flex-col justify-between p-4 text-white">
              <img
                className="absolute inset-0 w-full h-full object-cover opacity-55"
                alt="AI workout coach"
                src="/assets/coach-workout.jpg"
              />
              <div className="relative z-10 flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-[#0c0e11]/70 backdrop-blur-md border border-white/10 font-label-sm text-label-sm text-white">
                  AI Coach
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#ff6b00] text-white font-label-sm text-label-sm">
                  Live
                </span>
              </div>
              <div className="relative z-10 space-y-2">
                <div className="rounded-lg bg-[#0c0e11]/90 backdrop-blur-md border border-white/10 p-3 text-white">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-[#9ca3af]">Squat</span>
                    <span className="font-headline-sm text-headline-sm text-[#ff6b00]">08 / 12</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-[#ffb693] mt-1 flex items-center gap-1">
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                      check_circle
                    </span>
                    <span>Keep your back neutral</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="hidden sm:block absolute right-0 lg:-right-4 bottom-8 w-56 rounded-xl bg-[#0c0e11] p-3 ambient-shadow border border-white/10 rotate-6 z-10">
            <div className="rounded-lg bg-[#1a1c1f] p-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm text-[#9ca3af]">AI Nutrition</span>
                <span className="material-symbols-outlined text-[#ff6b00]" style={{ fontSize: 18 }}>
                  restaurant
                </span>
              </div>
              <div className="rounded-lg overflow-hidden h-24">
                <img className="w-full h-full object-cover" src="/assets/meal-salmon.jpg" alt="Salmon meal" />
              </div>
              <div className="bg-[#0c0e11] rounded-lg p-2.5 space-y-1 border border-white/5">
                <div className="flex justify-between items-center">
                  <span className="font-label-sm text-label-sm text-[#9ca3af]">Est. Calories</span>
                  <span className="font-label-lg text-label-lg text-white">~550 kcal</span>
                </div>
                <div className="flex justify-between font-label-sm text-label-sm text-[#9ca3af] pt-1">
                  <span>P: 35g</span>
                  <span>C: 65g</span>
                  <span>F: 15g</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function FeaturesSection() {
  return (
    <section className="py-20 lg:py-28 bg-[#0c0e11]" id="features">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile lg:font-headline-lg lg:text-headline-lg text-white">
            Everything You Need to Reach Your Goals
          </h2>
          <p className="font-body-lg text-body-lg text-[#9ca3af]">
            One intelligent companion for training, nutrition, and personal progress.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {FEATURE_CARDS.map((card) => (
            <div
              key={card.title}
              className="bg-[#1a1c1f] rounded-xl p-6 ambient-shadow border border-white/10 flex flex-col justify-between space-y-6 hover:-translate-y-1 transition-transform duration-200"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[#ff6b00]/15 text-[#ff6b00] flex items-center justify-center">
                  <span className="material-symbols-outlined">{card.icon}</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-white">{card.title}</h3>
                <p className="font-body-sm text-body-sm text-[#9ca3af]">{card.description}</p>
              </div>
              {card.footer}
            </div>
          ))}
          <FlowConnectors />
        </div>
      </div>
    </section>
  )
}

function HowItWorksSection() {
  return (
    <section className="py-20 lg:py-28 bg-[#111317]" id="how-it-works">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile lg:font-headline-lg lg:text-headline-lg text-white">
            Your Fitness Journey, Simplified
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {STEPS.map((step, index) => (
            <div key={step.title} className="bg-[#1a1c1f] rounded-xl p-6 ambient-shadow border border-white/10 space-y-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#ff6b00] text-white font-label-lg text-label-lg">
                {index + 1}
              </span>
              <h3 className="font-headline-sm text-headline-sm text-white">{step.title}</h3>
              <p className="font-body-sm text-body-sm text-[#9ca3af]">{step.description}</p>
            </div>
          ))}
          <FlowConnectors />
        </div>
      </div>
    </section>
  )
}

function AiCoachSection() {
  return (
    <section className="py-20 lg:py-28 bg-[#0c0e11]" id="ai-coach">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 flex justify-center">
          <div className="w-72 sm:w-80 rounded-xl bg-[#1a1c1f] p-3.5 ambient-shadow-lg border border-white/15">
            <div className="relative rounded-lg overflow-hidden bg-[#111317] aspect-[9/16] flex flex-col justify-between p-4 text-white">
              <img className="absolute inset-0 w-full h-full object-cover opacity-55" src="/assets/coach-workout.jpg" alt="AI workout coach" />
              <svg className="absolute inset-0 w-full h-full pointer-events-none" fill="none" viewBox="0 0 200 350">
                <circle cx="100" cy="80" fill="#ff6b00" r="5" />
                <circle cx="78" cy="118" fill="#ff6b00" r="4" />
                <circle cx="122" cy="118" fill="#ff6b00" r="4" />
                <circle cx="72" cy="175" fill="#ff6b00" r="4" />
                <circle cx="128" cy="175" fill="#ff6b00" r="4" />
                <circle cx="78" cy="240" fill="#ff6b00" r="4" />
                <circle cx="122" cy="240" fill="#ff6b00" r="4" />
                <path
                  d="M100 80 L78 118 L72 175 L78 240 M100 80 L122 118 L128 175 L122 240 M78 118 L122 118 M72 175 L128 175"
                  stroke="#ff6b00"
                  strokeDasharray="4 3"
                  strokeWidth="2.5"
                />
              </svg>
              <div className="relative z-10 flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-[#0c0e11]/75 backdrop-blur-md border border-white/10 font-label-sm text-label-sm flex items-center gap-1.5 text-white">
                  <span className="w-2 h-2 rounded-full bg-[#ff6b00]" />
                  <span>04:18</span>
                </span>
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-[#0c0e11]/75 backdrop-blur-md border border-white/10 flex items-center justify-center text-white">
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                      volume_up
                    </span>
                  </span>
                  <span className="w-8 h-8 rounded-full bg-[#0c0e11]/75 backdrop-blur-md border border-white/10 flex items-center justify-center text-white">
                    <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                      pause
                    </span>
                  </span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-[#0c0e11]/95 backdrop-blur-md border border-white/10 p-4 text-white space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-label-sm text-label-sm text-[#9ca3af] block">Exercise</span>
                    <span className="font-headline-sm text-headline-sm text-white">Squat</span>
                  </div>
                  <div className="text-right">
                    <span className="font-label-sm text-label-sm text-[#9ca3af] block">Reps</span>
                    <span className="font-headline-md text-headline-md text-[#ff6b00]">08 / 12</span>
                  </div>
                </div>
                <div className="pt-2 border-t border-white/10 flex items-center gap-2 text-[#ffb693] font-label-lg text-label-lg">
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                    check_circle
                  </span>
                  <span>Keep your back neutral</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile lg:font-headline-lg lg:text-headline-lg text-white">
            Your AI Coach. Right in Your Pocket.
          </h2>
          <p className="font-body-lg text-body-lg text-[#9ca3af]">
            Turn your phone into an intelligent workout companion with camera-based movement tracking.
          </p>
          <ul className="space-y-4 pt-2">
            {COACH_BULLETS.map((bullet) => (
              <li key={bullet.title} className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[#ff6b00] mt-0.5">check_circle</span>
                <div>
                  <span className="font-label-lg text-label-lg text-white block">{bullet.title}</span>
                  <span className="font-body-sm text-body-sm text-[#9ca3af]">{bullet.description}</span>
                </div>
              </li>
            ))}
          </ul>
          <div className="rounded-xl bg-[#1a1c1f] p-4 border border-white/10 flex items-center gap-3">
            <span className="material-symbols-outlined text-[#ff6b00]">verified_user</span>
            <p className="font-body-sm text-body-sm text-[#9ca3af]">
              Camera-based movement analysis is designed to work on-device.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function NutritionSection() {
  return (
    <section className="py-20 lg:py-28 bg-[#111317]" id="nutrition">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile lg:font-headline-lg lg:text-headline-lg text-white">
            Know What&apos;s on Your Plate.
          </h2>
          <p className="font-body-lg text-body-lg text-[#9ca3af]">
            Capture your meal, review AI-estimated nutrition information, and stay aligned with your goals.
          </p>
          <ul className="space-y-3">
            {NUTRITION_BULLETS.map((item) => (
              <li key={item} className="flex items-center gap-3 font-body-md text-body-md text-[#e2e4e9]">
                <span className="material-symbols-outlined text-[#ff6b00]" style={{ fontSize: 20 }}>
                  check_circle
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="pt-4">
            <span className="font-label-sm text-label-sm text-[#9ca3af] block mb-3">How Meal Logging Works</span>
            <div className="flex flex-wrap items-center gap-2">
              {MEAL_FLOW.map((step, index) => (
                <div key={step.label} className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1.5 rounded-full font-label-sm text-label-sm ${
                      step.variant === 'accent'
                        ? 'bg-[#ff6b00]/20 border border-[#ff6b00]/30 text-[#ff6b00]'
                        : step.variant === 'solid'
                          ? 'bg-[#ff6b00] text-white'
                          : 'bg-[#1a1c1f] border border-white/10 text-[#e2e4e9]'
                    }`}
                  >
                    {step.label}
                  </span>
                  {index < MEAL_FLOW.length - 1 && (
                    <span className="material-symbols-outlined text-[#9ca3af]" style={{ fontSize: 16 }}>
                      arrow_forward
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-sm rounded-xl bg-[#1a1c1f] p-4 ambient-shadow-lg border border-white/10 space-y-4">
            <div className="rounded-lg overflow-hidden h-56 relative">
              <img className="w-full h-full object-cover" src="/assets/meal-chicken.jpg" alt="Grilled chicken bowl" />
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#0c0e11]/85 backdrop-blur-md border border-white/10 font-label-sm text-label-sm text-white">
                AI Meal Analysis
              </span>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-white">Grilled Chicken Bowl</h3>
                  <span className="font-label-sm text-label-sm text-[#9ca3af]">
                    Illustrative estimates • Review before saving
                  </span>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#ff6b00]/20 text-[#ff6b00] font-label-lg text-label-lg">
                  ~550 kcal
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 pt-2">
                {[
                  { label: 'Protein', value: '~35g' },
                  { label: 'Carbs', value: '~65g' },
                  { label: 'Fat', value: '~15g' },
                ].map((macro) => (
                  <div key={macro.label} className="rounded-lg bg-[#111317] border border-white/5 p-3 text-center">
                    <span className="font-label-sm text-label-sm text-[#9ca3af] block">{macro.label}</span>
                    <span className="font-headline-sm text-headline-sm text-white">{macro.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function DashboardSection() {
  return (
    <section className="py-20 lg:py-28 bg-[#0c0e11]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile lg:font-headline-lg lg:text-headline-lg text-white">
            See the Bigger Picture of Your Health.
          </h2>
          <p className="font-body-lg text-body-lg text-[#9ca3af]">
            Bring your fitness goals, daily activities, and health trends together in one clear view.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-7 bg-[#1a1c1f] rounded-xl p-6 ambient-shadow border border-white/10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="font-label-sm text-label-sm text-[#9ca3af]">30-Day Overview</span>
                <h3 className="font-headline-sm text-headline-sm text-white">Body Health Trends (30 Days)</h3>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {[
                  { dot: '#ff6b00', label: 'Weight', value: '68.4 kg (-1.2)', text: 'text-[#ff6b00]' },
                  { dot: '#10b981', label: 'Muscle', value: '42.8% (+1.4%)', text: 'text-[#10b981]' },
                  { dot: '#38bdf8', label: 'Body Fat', value: '16.2% (-0.8%)', text: 'text-[#38bdf8]' },
                ].map((legend) => (
                  <div
                    key={legend.label}
                    className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#111317] border border-white/5"
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: legend.dot }} />
                    <span className="font-label-sm text-label-sm text-[#e2e4e9]">{legend.label}</span>
                    <span className={`font-label-sm text-label-sm ${legend.text}`}>{legend.value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative pt-2">
              <svg className="w-full h-48 overflow-visible" viewBox="0 0 600 180" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="grad-weight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff6b00" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#ff6b00" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="grad-muscle" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="grad-fat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                  </linearGradient>
                  <filter id="glow-orange" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <filter id="glow-emerald" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <filter id="glow-cyan" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <line x1="40" y1="25" x2="580" y2="25" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
                <line x1="40" y1="65" x2="580" y2="65" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
                <line x1="40" y1="105" x2="580" y2="105" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
                <line x1="40" y1="145" x2="580" y2="145" stroke="rgba(255,255,255,0.1)" />
                <text x="32" y="29" fill="#9ca3af" fontSize="10" textAnchor="end" fontFamily="Inter, sans-serif">High</text>
                <text x="32" y="69" fill="#9ca3af" fontSize="10" textAnchor="end" fontFamily="Inter, sans-serif">Mid</text>
                <text x="32" y="109" fill="#9ca3af" fontSize="10" textAnchor="end" fontFamily="Inter, sans-serif">Low</text>
                <text x="55" y="166" fill="#9ca3af" fontSize="11" textAnchor="middle" fontFamily="Inter, sans-serif">Week 1</text>
                <text x="225" y="166" fill="#9ca3af" fontSize="11" textAnchor="middle" fontFamily="Inter, sans-serif">Week 2</text>
                <text x="395" y="166" fill="#9ca3af" fontSize="11" textAnchor="middle" fontFamily="Inter, sans-serif">Week 3</text>
                <text x="565" y="166" fill="#9ca3af" fontSize="11" textAnchor="middle" fontFamily="Inter, sans-serif">Week 4</text>
                <path d="M 55 42 C 125 44, 165 56, 225 62 C 285 68, 335 76, 395 85 C 455 94, 505 98, 565 104 L 565 145 L 55 145 Z" fill="url(#grad-weight)" />
                <path d="M 55 112 C 125 108, 165 98, 225 92 C 285 86, 335 74, 395 66 C 455 58, 505 48, 565 42 L 565 145 L 55 145 Z" fill="url(#grad-muscle)" />
                <path d="M 55 78 C 125 82, 165 86, 225 95 C 285 104, 335 108, 395 115 C 455 122, 505 124, 565 128 L 565 145 L 55 145 Z" fill="url(#grad-fat)" />
                <path d="M 55 42 C 125 44, 165 56, 225 62 C 285 68, 335 76, 395 85 C 455 94, 505 98, 565 104" stroke="#ff6b00" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                <path d="M 55 112 C 125 108, 165 98, 225 92 C 285 86, 335 74, 395 66 C 455 58, 505 48, 565 42" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                <path d="M 55 78 C 125 82, 165 86, 225 95 C 285 104, 335 108, 395 115 C 455 122, 505 124, 565 128" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                <circle cx="565" cy="104" r="5" fill="#ff6b00" stroke="#1a1c1f" strokeWidth="2" filter="url(#glow-orange)" />
                <circle cx="565" cy="42" r="5" fill="#10b981" stroke="#1a1c1f" strokeWidth="2" filter="url(#glow-emerald)" />
                <circle cx="565" cy="128" r="5" fill="#38bdf8" stroke="#1a1c1f" strokeWidth="2" filter="url(#glow-cyan)" />
              </svg>
            </div>
          </div>

          <div className="md:col-span-5 grid grid-cols-1 gap-6">
            <div className="bg-[#1a1c1f] rounded-xl p-6 ambient-shadow border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm text-[#9ca3af]">Fitness Goal Progress</span>
                <span className="font-label-lg text-label-lg text-[#ff6b00]">82%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-[#282a2d] overflow-hidden">
                <div className="h-full w-4/5 rounded-full bg-[#ff6b00]" />
              </div>
              <p className="font-body-sm text-body-sm text-[#9ca3af]">4 of 5 weekly workouts completed</p>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-[#1a1c1f] rounded-xl p-5 ambient-shadow border border-white/10 space-y-1">
                <span className="font-label-sm text-label-sm text-[#9ca3af]">Daily Activity</span>
                <div className="font-headline-md text-headline-md text-white">8,420</div>
                <span className="font-body-sm text-body-sm text-[#ffb693]">Steps today</span>
              </div>
              <div className="bg-[#1a1c1f] rounded-xl p-5 ambient-shadow border border-white/10 space-y-1">
                <span className="font-label-sm text-label-sm text-[#9ca3af]">Nutrition</span>
                <div className="font-headline-md text-headline-md text-white">1,950</div>
                <span className="font-body-sm text-body-sm text-[#9ca3af]">kcal logged</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function DailyPlannerSection() {
  return (
    <section className="py-20 lg:py-28 bg-[#111317]">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile lg:font-headline-lg lg:text-headline-lg text-white">
            A Plan That Fits Your Life.
          </h2>
          <p className="font-body-lg text-body-lg text-[#9ca3af]">
            Stay organized with personalized daily workouts, meals, and activities.
          </p>
        </div>
        <div className="lg:col-span-7">
          <div className="bg-[#1a1c1f] rounded-xl p-6 ambient-shadow-lg border border-white/10 space-y-4">
            {DAILY_PLAN.map((item) => (
              <div
                key={item.time}
                className={`flex items-center justify-between p-4 rounded-xl border ${
                  item.active ? 'bg-[#1e2023] border-white/10' : 'bg-[#111317] border-white/5'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className="w-10 h-10 rounded-lg bg-[#ff6b00]/15 text-[#ff6b00] flex items-center justify-center">
                    <span className="material-symbols-outlined">{item.icon}</span>
                  </span>
                  <div>
                    <span className="font-label-sm text-label-sm text-[#9ca3af] block">{item.time}</span>
                    <span className="font-label-lg text-label-lg text-white">{item.title}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full font-label-sm text-label-sm ${
                      item.active ? 'bg-[#282a2d] text-[#9ca3af]' : 'bg-[#ff6b00]/15 text-[#ffb693]'
                    }`}
                  >
                    {item.status}
                  </span>
                  <button
                    className={`px-3 py-1.5 rounded-full font-label-sm text-label-sm transition-colors ${
                      item.active
                        ? 'bg-[#ff6b00] text-white hover:bg-[#e55f00]'
                        : 'bg-[#1a1c1f] border border-white/10 text-[#e2e4e9]'
                    }`}
                    type="button"
                  >
                    {item.action}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function TrustSection() {
  return (
    <section className="py-20 lg:py-28 bg-[#0c0e11]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile lg:font-headline-lg lg:text-headline-lg text-white">
            Your Health Journey Is Personal.
          </h2>
          <p className="font-body-lg text-body-lg text-[#9ca3af]">
            AIVO is designed to give you control over your fitness and nutrition information.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TRUST_CARDS.map((card) => (
            <div key={card.title} className="bg-[#1a1c1f] rounded-xl p-6 ambient-shadow border border-white/10 space-y-3">
              <span className="w-11 h-11 rounded-xl bg-[#ff6b00]/15 text-[#ff6b00] flex items-center justify-center">
                <span className="material-symbols-outlined">{card.icon}</span>
              </span>
              <h3 className="font-headline-sm text-headline-sm text-white">{card.title}</h3>
              <p className="font-body-sm text-body-sm text-[#9ca3af]">{card.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function CtaSection() {
  return (
    <section className="py-20 lg:py-28 bg-[#111317]" id="cta">
      <div className="max-w-7xl mx-auto px-6">
        <div className="rounded-xl bg-gradient-to-br from-[#ff6b00] to-[#cc5500] text-white p-10 lg:p-16 ambient-shadow-lg text-center space-y-6">
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile lg:font-headline-lg lg:text-headline-lg text-white">
            Ready to Build a Healthier Routine?
          </h2>
          <p className="font-body-lg text-body-lg text-white/90 max-w-xl mx-auto">
            Start your journey with personalized fitness and nutrition guidance.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link to="/login" className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#111317] hover:bg-[#1a1c1f]">
              Get Started with AIVO
            </Link>
            <Link to="/#how-it-works" className="w-full sm:w-auto px-7 py-3.5 rounded-full" variant="outline">
              Explore How It Works
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function FaqSection() {
  return (
    <section className="py-20 lg:py-28 bg-[#0c0e11]" id="faq">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center space-y-3 mb-12">
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile lg:font-headline-lg lg:text-headline-lg text-white">
            Frequently Asked Questions
          </h2>
        </div>
        <FaqAccordion />
      </div>
    </section>
  )
}

export function LandingPage() {
  return (
    <MainLayout>
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <AiCoachSection />
      <NutritionSection />
      <DashboardSection />
      <DailyPlannerSection />
      <TrustSection />
      <CtaSection />
      <FaqSection />
    </MainLayout>
  )
}
