import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import type { DebriefFormData } from '@/types/index';
import { DebriefSlider } from './DebriefSlider';
import { MissionStatusSelect } from './MissionStatusSelect';
import { SleepInput } from './SleepInput';
import { ObstaclePicker } from './ObstaclePicker';
import { ReflectionInput } from './ReflectionInput';
import { Button } from '@/components/ui/Button';

interface DebriefModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: DebriefFormData) => Promise<void>;
  onSkip: () => void;
}

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({
    x: direction > 0 ? -300 : 300,
    opacity: 0,
  }),
};

export function DebriefModal({ isOpen, onClose, onSubmit, onSkip }: DebriefModalProps) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<DebriefFormData>({
    rating: 5,
    missionStatus: 'yes',
    sleepHours: 7,
    energy: 5,
    focus: 5,
    stress: 5,
    obstacle: 'low_motivation',
    obstacleDescription: '',
    reflection: '',
  });

  const questions = [
    { title: 'How would you rate today?' },
    { title: 'Did you complete today\'s mission?' },
    { title: 'How many hours did you sleep?' },
    { title: 'How was your energy today?' },
    { title: 'How focused were you today?' },
    { title: 'Stress level' },
    { title: 'What was today\'s biggest obstacle?' },
    { title: 'One thing to do differently tomorrow' },
  ];

  const goNext = useCallback(() => {
    if (step < questions.length - 1) {
      setDirection(1);
      setStep((s) => s + 1);
    }
  }, [step, questions.length]);

  const goPrev = useCallback(() => {
    if (step > 0) {
      setDirection(-1);
      setStep((s) => s - 1);
    }
  }, [step]);

  const handleSubmit = async () => {
    setSubmitting(true);
    await onSubmit(formData);
    setSubmitting(false);
    setStep(0);
    onClose();
  };

  const handleClose = () => {
    setStep(0);
    onClose();
  };

  const handleSkip = () => {
    onSkip();
    setStep(0);
    onClose();
  };

  const update = <K extends keyof DebriefFormData>(key: K, value: DebriefFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const renderQuestion = () => {
    switch (step) {
      case 0:
        return (
          <DebriefSlider
            value={formData.rating}
            onChange={(v) => update('rating', v)}
            labels={{
              1: 'Terrible',
              3: 'Bad',
              5: 'Okay',
              7: 'Good',
              10: 'Excellent',
            }}
          />
        );
      case 1:
        return (
          <MissionStatusSelect
            value={formData.missionStatus}
            onChange={(v) => update('missionStatus', v)}
          />
        );
      case 2:
        return (
          <SleepInput
            value={formData.sleepHours}
            onChange={(v) => update('sleepHours', v)}
          />
        );
      case 3:
        return (
          <DebriefSlider
            value={formData.energy}
            onChange={(v) => update('energy', v)}
            labels={{
              1: 'Exhausted',
              3: 'Low',
              5: 'Moderate',
              7: 'High',
              10: 'Peak',
            }}
          />
        );
      case 4:
        return (
          <DebriefSlider
            value={formData.focus}
            onChange={(v) => update('focus', v)}
            labels={{
              1: 'Scattered',
              3: 'Wandering',
              5: 'Steady',
              7: 'Sharp',
              10: 'Flow state',
            }}
          />
        );
      case 5:
        return (
          <DebriefSlider
            value={formData.stress}
            onChange={(v) => update('stress', v)}
            labels={{
              1: 'Zen',
              3: 'Calm',
              5: 'Moderate',
              7: 'Tense',
              10: 'Overwhelmed',
            }}
          />
        );
      case 6:
        return (
          <ObstaclePicker
            value={formData.obstacle}
            description={formData.obstacleDescription}
            onChange={(v) => update('obstacle', v)}
            onDescriptionChange={(v) => update('obstacleDescription', v)}
          />
        );
      case 7:
        return (
          <ReflectionInput
            value={formData.reflection}
            onChange={(v) => update('reflection', v)}
          />
        );
      default:
        return null;
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/95 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative w-full max-w-lg mx-4"
          >
            <button
              onClick={handleSkip}
              className="absolute -top-12 right-0 text-sm text-gray-500 hover:text-gray-300 transition-colors"
            >
              Skip for today
            </button>

            <div className="bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-gray-800 shadow-2xl overflow-hidden">
              <div className="p-6 pb-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500 font-medium">
                    {step + 1} / {questions.length}
                  </span>
                  <button
                    onClick={handleClose}
                    className="p-1 hover:bg-gray-800 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-1 mb-6">
                  <motion.div
                    className="bg-blue-500 h-1 rounded-full"
                    animate={{ width: `${((step + 1) / questions.length) * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              <div className="px-6 pb-6 min-h-[280px] flex flex-col">
                <h2 className="text-xl font-semibold text-gray-100 mb-8 text-center">
                  {questions[step].title}
                </h2>

                <div className="flex-1 flex items-center">
                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.div
                      key={step}
                      custom={direction}
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.25 }}
                      className="w-full"
                    >
                      {renderQuestion()}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              <div className="flex items-center justify-between p-6 pt-0">
                <Button
                  variant="ghost"
                  onClick={goPrev}
                  disabled={step === 0}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back
                </Button>

                {step === questions.length - 1 ? (
                  <Button
                    variant="primary"
                    onClick={handleSubmit}
                    loading={submitting}
                  >
                    <Check className="w-4 h-4" />
                    Complete
                  </Button>
                ) : (
                  <Button variant="primary" onClick={goNext}>
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
