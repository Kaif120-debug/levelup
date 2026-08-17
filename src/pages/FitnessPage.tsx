import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SideNavBar } from '../components/SideNavBar';
import { useApp } from '../context/AppContext';

export const FitnessPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, toggleExercise, updateWeight, updateProtein, openAIModal, startCustomWorkout } = useApp();
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [newWeightInput, setNewWeightInput] = useState(state.fitness.weight.toString());
  const [showWorkoutModal, setShowWorkoutModal] = useState(false);
  const [activeExerciseIndex, setActiveExerciseIndex] = useState(0);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [customMuscle, setCustomMuscle] = useState('Upper Body');
  const [isGeneratingProtocol, setIsGeneratingProtocol] = useState(false);

  const handleUpdateWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(newWeightInput);
    if (!isNaN(val)) {
      updateWeight(val);
    }
    setShowWeightModal(false);
  };

  const handleGenerateAIProtocol = async () => {
    setIsGeneratingProtocol(true);
    try {
      const res = await fetch('/api/ai/generate-workout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetMuscle: customMuscle,
          splitType: 'Hypertrophy',
          fitnessLevel: 'Advanced',
        }),
      });
      const data = await res.json();
      if (data.exercises) {
        startCustomWorkout({
          title: data.protocolName || `${customMuscle} Hypertrophy`,
          duration: data.duration || '45 min',
          exercises: data.exercises,
        });
        setShowCustomizeModal(false);
      }
    } catch (e) {
      console.warn('AI Workout error:', e);
    } finally {
      setIsGeneratingProtocol(false);
    }
  };

  const currentExercises = state.fitness.todaysProtocol.exercises;
  const completedExercisesCount = currentExercises.filter((e) => e.completed).length;

  return (
    <div className="flex min-h-screen">
      <SideNavBar active="fitness" />
      <main className="ml-[280px] flex-1 py-section-gap px-margin-desktop bg-surface-bright overflow-y-auto min-h-screen">
        <div className="max-w-container-max mx-auto space-y-stack-lg animate-fade-up">
          {/* Header */}
          <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
            <div>
              <h2 className="font-display-lg text-display-lg text-on-surface">Fitness Overview</h2>
              <p className="text-on-surface-variant font-body-md">Stay on track with your goals.</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => openAIModal('Generate a personalized hypertrophy workout for today')}
                className="px-4 py-3 font-label-caps border border-primary text-primary rounded hover:bg-primary-fixed/20 transition-colors uppercase cursor-pointer"
              >
                AI COACH
              </button>
              <button
                onClick={() => navigate('/fitness-plan')}
                className="px-6 py-3 font-label-caps border border-on-surface rounded hover:bg-surface-container-low transition-colors uppercase cursor-pointer"
              >
                WORKOUT PLAN
              </button>
            </div>
          </header>

          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
            {/* Weight Card */}
            <div
              onClick={() => setShowWeightModal(true)}
              className="bg-surface-container-lowest p-8 rounded border border-surface-variant flex flex-col justify-between hover:border-primary transition-colors cursor-pointer shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">monitor_weight</span>
                    <span className="font-label-caps text-on-surface-variant">Weight</span>
                  </div>
                  <span className="material-symbols-outlined text-sm text-on-surface-variant">edit</span>
                </div>
                <p className="text-stat-number">
                  {state.fitness.weight.toFixed(1)}{' '}
                  <span className="text-body-md font-normal text-on-surface-variant">kg</span>
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-outline-variant/30 flex justify-between text-xs">
                <span className="text-on-surface-variant font-label-caps">TARGET</span>
                <strong className="text-primary">{state.fitness.targetWeight.toFixed(1)} kg</strong>
              </div>
            </div>

            {/* Streak Card */}
            <div className="bg-surface-container-lowest p-8 rounded border border-surface-variant shadow-sm flex flex-col justify-between">
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-primary">local_fire_department</span>
                <span className="font-label-caps text-on-surface-variant">Streak</span>
              </div>
              <p className="text-stat-number">
                {state.fitness.streak}{' '}
                <span className="text-body-md font-normal text-on-surface-variant">days</span>
              </p>
              <div className="mt-8 pt-4 border-t border-outline-variant/30 text-xs text-on-surface-variant">
                Consistent daily habits active
              </div>
            </div>

            {/* This Week Card */}
            <div className="bg-surface-container-lowest p-8 rounded border border-surface-variant shadow-sm flex flex-col justify-between">
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-primary">event_available</span>
                <span className="font-label-caps text-on-surface-variant">This Week</span>
              </div>
              <p className="text-stat-number">
                {state.fitness.weeklyWorkoutsCount}/{state.fitness.weeklyWorkoutsTarget}{' '}
                <span className="text-body-md font-normal text-on-surface-variant">workouts</span>
              </p>
              <div className="mt-8 pt-4 border-t border-outline-variant/30 text-xs text-primary font-bold">
                1 session left to hit target!
              </div>
            </div>

            {/* Protein Card */}
            <div className="bg-surface-container-lowest p-8 rounded border border-surface-variant shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">restaurant</span>
                  <span className="font-label-caps text-on-surface-variant">Protein</span>
                </div>
                <button
                  onClick={() => updateProtein(Math.min(state.fitness.proteinTarget, state.fitness.proteinCurrent + 20))}
                  className="text-xs text-primary hover:underline font-bold"
                >
                  +20g
                </button>
              </div>
              <p className="text-stat-number">
                {state.fitness.proteinCurrent}/{state.fitness.proteinTarget}g
              </p>
              <div className="mt-4 h-2 w-full bg-surface-container-high rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-container transition-all duration-500"
                  style={{
                    width: `${Math.min(100, (state.fitness.proteinCurrent / state.fitness.proteinTarget) * 100)}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>

          {/* Today's Protocol Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter mt-section-gap">
            <div className="lg:col-span-8 bg-surface-container-lowest p-8 rounded-xl border border-surface-variant shadow-sm">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-label-caps text-primary-container uppercase">Today's Protocol</h3>
                <span className="text-xs bg-primary-fixed/30 text-primary px-3 py-1 rounded-full font-bold">
                  {completedExercisesCount}/{currentExercises.length} Done
                </span>
              </div>
              <h2 className="font-headline-lg mb-8 text-on-surface">{state.fitness.todaysProtocol.title}</h2>

              <ul className="space-y-4">
                {currentExercises.map((exercise, index) => (
                  <li
                    key={exercise.id}
                    onClick={() => toggleExercise(exercise.id)}
                    className="flex justify-between items-center py-3 border-b border-surface-variant cursor-pointer hover:bg-surface-container-low/60 px-3 rounded transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`material-symbols-outlined text-xl ${
                          exercise.completed ? 'text-primary fill-icon' : 'text-outline-variant group-hover:text-primary'
                        }`}
                      >
                        {exercise.completed ? 'check_circle' : 'radio_button_unchecked'}
                      </span>
                      <span className={`font-medium ${exercise.completed ? 'line-through text-on-surface-variant' : 'text-on-surface'}`}>
                        {index + 1}. {exercise.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      {exercise.weightUsed && (
                        <span className="text-xs bg-surface-container-high px-2 py-0.5 rounded text-on-surface">
                          {exercise.weightUsed}
                        </span>
                      )}
                      <span className="text-on-surface-variant font-label-caps">{exercise.setsReps}</span>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row gap-4 mt-8">
                <button
                  onClick={() => setShowWorkoutModal(true)}
                  className="flex-1 py-4 bg-primary-container text-on-primary rounded font-label-caps uppercase hover:bg-primary transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]">play_arrow</span>
                  Start Workout Session
                </button>
                <button
                  onClick={() => setShowCustomizeModal(true)}
                  className="flex-1 py-4 border border-on-surface rounded font-label-caps uppercase hover:bg-surface-container-low transition-colors cursor-pointer"
                >
                  Customize / AI Protocol
                </button>
              </div>
            </div>

            <div
              className="lg:col-span-4 rounded-xl border border-surface-variant bg-cover bg-center h-64 lg:h-auto min-h-[360px] shadow-sm relative overflow-hidden flex flex-col justify-end p-6 text-white"
              style={{
                backgroundImage:
                  "linear-gradient(to top, rgba(0,0,0,0.85), rgba(0,0,0,0.1)), url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop&q=80')",
              }}
            >
              <div className="relative z-10">
                <span className="text-xs font-bold uppercase tracking-wider text-primary-fixed block mb-1">
                  Hypertrophy Coach
                </span>
                <h4 className="font-headline-sm mb-2 text-white">Progressive Overload Principle</h4>
                <p className="text-xs text-white/80 leading-relaxed">
                  Log your working weights each session to trigger continuous muscle protein synthesis and progressive adaptation.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Update Weight Modal */}
        {showWeightModal && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 max-w-sm w-full animate-fade-up">
              <h3 className="font-headline-sm text-primary mb-4">Log Today's Weight</h3>
              <form onSubmit={handleUpdateWeight} className="space-y-4">
                <div>
                  <label className="font-label-caps text-xs block mb-1">Weight in kg</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newWeightInput}
                    onChange={(e) => setNewWeightInput(e.target.value)}
                    className="w-full border border-outline-variant rounded p-3 text-lg font-bold outline-none focus:border-primary"
                    required
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowWeightModal(false)}
                    className="px-4 py-2 border rounded font-label-caps text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-primary-container text-on-primary rounded font-label-caps text-xs uppercase"
                  >
                    Save Metric
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Customize / AI Protocol Builder Modal */}
        {showCustomizeModal && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-8 max-w-md w-full animate-fade-up shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-headline-sm text-primary">Customize Protocol</h3>
                  <p className="text-xs text-on-surface-variant">Generate scientific hypertrophy splits via Gemini</p>
                </div>
                <button onClick={() => setShowCustomizeModal(false)} className="text-on-surface-variant hover:text-on-surface">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="font-label-caps text-xs block mb-2">Target Muscle Group</label>
                  <select
                    value={customMuscle}
                    onChange={(e) => setCustomMuscle(e.target.value)}
                    className="w-full border border-outline-variant rounded-lg p-3 text-sm bg-surface-container-lowest"
                  >
                    <option value="Upper Body Hypertrophy">Upper Body Hypertrophy (Chest, Back, Arms)</option>
                    <option value="Push Focus (Chest, Shoulders, Triceps)">Push Focus (Chest, Shoulders, Triceps)</option>
                    <option value="Pull Focus (Lats, Upper Back, Biceps)">Pull Focus (Lats, Upper Back, Biceps)</option>
                    <option value="Legs & Glutes Quad Dominant">Legs & Glutes Quad Dominant</option>
                    <option value="Full Body Athletic Conditioning">Full Body Athletic Conditioning</option>
                  </select>
                </div>

                <div className="p-4 bg-surface-container-low rounded-lg text-xs space-y-1">
                  <p className="font-bold text-on-surface">Hypertrophy Targets:</p>
                  <p className="text-on-surface-variant">4-5 Compound & Isolation exercises, 8-12 rep range, 90s rest periods.</p>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => setShowCustomizeModal(false)}
                    className="px-5 py-2.5 border rounded-lg font-label-caps text-xs uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleGenerateAIProtocol}
                    disabled={isGeneratingProtocol}
                    className="px-6 py-2.5 bg-primary-container text-on-primary rounded-lg font-label-caps text-xs uppercase flex items-center gap-2 hover:bg-primary transition-colors disabled:opacity-50"
                  >
                    {isGeneratingProtocol ? 'Generating...' : 'Generate with AI'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Live Active Workout Session Modal */}
        {showWorkoutModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-8 max-w-lg w-full shadow-2xl animate-fade-up">
              <div className="flex justify-between items-center pb-4 border-b">
                <div>
                  <span className="font-label-caps text-primary text-xs uppercase block">Active Session</span>
                  <h3 className="font-headline-sm">{state.fitness.todaysProtocol.title}</h3>
                </div>
                <button
                  onClick={() => setShowWorkoutModal(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container-high"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <div className="py-6 text-center">
                <p className="text-xs font-label-caps text-on-surface-variant mb-2">Exercise {activeExerciseIndex + 1} of {currentExercises.length}</p>
                <h2 className="font-headline-lg text-primary mb-2">{currentExercises[activeExerciseIndex]?.name}</h2>
                <span className="font-label-caps text-sm bg-surface-container-high px-4 py-1.5 rounded-full inline-block mb-6">
                  Target: {currentExercises[activeExerciseIndex]?.setsReps}
                </span>

                <div className="flex justify-center items-center gap-4 mb-8">
                  <button
                    onClick={() => toggleExercise(currentExercises[activeExerciseIndex]?.id)}
                    className={`px-6 py-3 rounded-lg font-label-caps text-xs uppercase flex items-center gap-2 transition-colors ${
                      currentExercises[activeExerciseIndex]?.completed
                        ? 'bg-primary text-on-primary'
                        : 'border-2 border-primary text-primary hover:bg-primary/10'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {currentExercises[activeExerciseIndex]?.completed ? 'check' : 'done'}
                    </span>
                    {currentExercises[activeExerciseIndex]?.completed ? 'Completed' : 'Mark Completed'}
                  </button>
                </div>

                <div className="flex justify-between items-center pt-4 border-t">
                  <button
                    disabled={activeExerciseIndex === 0}
                    onClick={() => setActiveExerciseIndex(activeExerciseIndex - 1)}
                    className="px-4 py-2 border rounded font-label-caps text-xs disabled:opacity-30"
                  >
                    PREV
                  </button>
                  <span className="text-xs text-on-surface-variant font-medium">
                    {completedExercisesCount} of {currentExercises.length} finished
                  </span>
                  {activeExerciseIndex < currentExercises.length - 1 ? (
                    <button
                      onClick={() => setActiveExerciseIndex(activeExerciseIndex + 1)}
                      className="px-4 py-2 bg-primary-container text-on-primary rounded font-label-caps text-xs uppercase"
                    >
                      NEXT
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setShowWorkoutModal(false);
                        alert('Workout Finished! Great job staying consistent.');
                      }}
                      className="px-5 py-2 bg-primary text-on-primary rounded font-label-caps text-xs uppercase"
                    >
                      FINISH
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
