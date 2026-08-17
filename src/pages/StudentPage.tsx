import React, { useState } from 'react';
import { SideNavBar } from '../components/SideNavBar';
import { useApp } from '../context/AppContext';
import { Assignment } from '../types';

export const StudentPage: React.FC = () => {
  const { state, addAssignment, updateAssignmentStatus, openAIModal } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [subject, setSubject] = useState('');
  const [task, setTask] = useState('');
  const [dueDate, setDueDate] = useState('Nov 05');
  const [status, setStatus] = useState<Assignment['status']>('In Progress');

  const handleAddAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !task.trim()) return;

    addAssignment({
      subject,
      task,
      dueDate,
      status,
    });

    setSubject('');
    setTask('');
    setShowAddModal(false);
  };

  const student = state.student;

  return (
    <div className="flex min-h-screen">
      <SideNavBar active="student" />
      <main className="ml-[280px] flex-1 py-stack-lg px-margin-desktop bg-background min-h-screen overflow-y-auto">
        <div className="max-w-container-max mx-auto space-y-stack-lg animate-fade-up">
          {/* Header */}
          <header className="mb-stack-lg flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
            <div>
              <h2 className="font-display-lg text-display-lg text-on-surface">Student Workspace</h2>
              <p className="font-body-lg text-on-surface-variant">Your central hub for academic clarity.</p>
            </div>
            <button
              onClick={() => openAIModal('Generate a study review guide and flashcard concepts for Calculus II & Physics')}
              className="px-4 py-2.5 border border-primary text-primary rounded font-label-caps uppercase text-xs hover:bg-primary-fixed/20 transition-colors"
            >
              AI Study Tutor
            </button>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
            {/* Left Section (8 cols) */}
            <div className="lg:col-span-8 flex flex-col gap-gutter">
              {/* Next Milestone Card */}
              <div className="bg-surface border border-outline-variant/60 p-8 rounded-xl relative overflow-hidden group shadow-sm">
                <p className="font-label-caps text-secondary uppercase mb-4 tracking-widest text-xs">
                  Next Milestone
                </p>
                <div className="flex items-end gap-6 mb-2">
                  <span className="font-display-xl text-primary leading-none">
                    {student.milestoneDays}
                  </span>
                  <div className="pb-2">
                    <h3 className="font-headline-lg text-on-surface leading-tight">Days Remaining</h3>
                    <p className="text-on-surface-variant text-sm font-medium">{student.milestoneName}</p>
                  </div>
                </div>
                <div className="w-full bg-surface-container-high h-2 mt-6 rounded-full overflow-hidden">
                  <div
                    className="bg-primary-container h-full transition-all duration-700"
                    style={{ width: `${student.milestoneProgress}%` }}
                  ></div>
                </div>
              </div>

              {/* Active Assignments Table */}
              <div className="bg-surface border border-outline-variant/60 rounded-xl overflow-hidden shadow-sm">
                <div className="p-6 border-b border-outline-variant/60 flex justify-between items-center bg-surface-container-lowest">
                  <h3 className="font-headline-sm text-on-surface">Active Assignments</h3>
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="text-primary font-label-caps border border-primary/50 px-4 py-2 rounded text-xs uppercase hover:bg-primary-fixed/20 transition-colors cursor-pointer"
                  >
                    ADD NEW
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-surface-container-low border-b border-outline-variant/40">
                      <tr>
                        <th className="p-4 uppercase font-label-caps text-xs text-on-surface-variant">Subject</th>
                        <th className="p-4 uppercase font-label-caps text-xs text-on-surface-variant">Task</th>
                        <th className="p-4 uppercase font-label-caps text-xs text-on-surface-variant">Due Date</th>
                        <th className="p-4 uppercase font-label-caps text-xs text-on-surface-variant">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/30 text-sm">
                      {student.assignments.map((as) => (
                        <tr key={as.id} className="hover:bg-surface-container-lowest transition-colors">
                          <td className="p-4 font-bold text-primary">{as.subject}</td>
                          <td className="p-4 font-medium text-on-surface">{as.task}</td>
                          <td className="p-4 text-on-surface-variant text-xs">{as.dueDate}</td>
                          <td className="p-4">
                            <select
                              value={as.status}
                              onChange={(e) => updateAssignmentStatus(as.id, e.target.value as Assignment['status'])}
                              className={`px-3 py-1 rounded-full text-xs font-semibold border border-outline-variant/40 outline-none ${
                                as.status === 'Completed'
                                  ? 'bg-primary-fixed text-on-primary-fixed'
                                  : as.status === 'In Progress'
                                  ? 'bg-surface-container-high text-on-surface'
                                  : 'bg-secondary-container text-on-secondary-container'
                              }`}
                            >
                              <option value="In Progress">In Progress</option>
                              <option value="Completed">Completed</option>
                              <option value="Pending Review">Pending Review</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right Section (4 cols) */}
            <div className="lg:col-span-4 space-y-gutter">
              {/* Today's Study Plan */}
              <div className="bg-surface border border-outline-variant/60 p-8 rounded-xl shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-headline-sm text-on-surface">Today's Plan</h3>
                  <span className="material-symbols-outlined text-primary">calendar_month</span>
                </div>

                <div className="space-y-4 border-l-2 border-primary/40 pl-6 relative">
                  {student.studyBlocks.map((block, idx) => (
                    <div key={idx} className="pb-4 relative">
                      <div className="absolute -left-[31px] top-1 w-3 h-3 rounded-full bg-primary ring-4 ring-surface"></div>
                      <p className="text-xs uppercase text-secondary font-label-caps">{block.time}</p>
                      <p className="font-medium text-sm text-on-surface mt-0.5">{block.title}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Add Assignment Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-8 max-w-md w-full animate-fade-up shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-headline-sm text-primary">Add Assignment</h3>
                <button onClick={() => setShowAddModal(false)} className="text-on-surface-variant hover:text-on-surface">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <form onSubmit={handleAddAssignment} className="space-y-4">
                <div>
                  <label className="font-label-caps text-xs block mb-1">Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="E.g. Computer Science, Physics"
                    className="w-full border border-outline-variant rounded-lg p-2.5 text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="font-label-caps text-xs block mb-1">Task / Assignment Name</label>
                  <input
                    type="text"
                    value={task}
                    onChange={(e) => setTask(e.target.value)}
                    placeholder="E.g. Final Problem Set & Research"
                    className="w-full border border-outline-variant rounded-lg p-2.5 text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="font-label-caps text-xs block mb-1">Due Date</label>
                  <input
                    type="text"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    placeholder="E.g. Nov 10"
                    className="w-full border border-outline-variant rounded-lg p-2.5 text-sm"
                    required
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 border rounded font-label-caps text-xs uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-primary-container text-on-primary rounded font-label-caps text-xs uppercase hover:bg-primary transition-colors"
                  >
                    Save Assignment
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
