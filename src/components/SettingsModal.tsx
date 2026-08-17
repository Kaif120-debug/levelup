import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Link } from 'react-router-dom';

export const SettingsModal: React.FC = () => {
  const { isSettingsOpen, closeSettings, state, updateProfile, cancelSubscription, subscribeUser } = useApp();
  const [activeTab, setActiveTab] = useState<'profile' | 'subscription'>('profile');
  
  const [name, setName] = useState(state.profile.name);
  const [title, setTitle] = useState(state.profile.title);
  const [email, setEmail] = useState(state.profile.email);
  const [savedMessage, setSavedMessage] = useState(false);

  if (!isSettingsOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, title, email });
    setSavedMessage(true);
    setTimeout(() => {
      setSavedMessage(false);
      closeSettings();
    }, 900);
  };

  const isSubActive = state.subscription?.status === 'active';

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-fade-up">
        {/* Header */}
        <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-surface">
          <div>
            <h3 className="font-headline-sm text-primary">Settings & Preferences</h3>
            <p className="text-xs text-on-surface-variant">Manage your account profile and LEVELUP subscription</p>
          </div>
          <button
            onClick={closeSettings}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container-high text-on-surface-variant"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-outline-variant bg-surface-container-low px-6 pt-2">
          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-3 px-3 text-xs font-label-caps uppercase transition-colors border-b-2 ${
              activeTab === 'profile'
                ? 'border-primary text-primary font-bold'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Profile Info
          </button>
          <button
            onClick={() => setActiveTab('subscription')}
            className={`pb-3 px-3 text-xs font-label-caps uppercase transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'subscription'
                ? 'border-primary text-primary font-bold'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span>Membership & Billing</span>
            <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
          </button>
        </div>

        {/* Tab 1: Profile Form */}
        {activeTab === 'profile' && (
          <form onSubmit={handleSave} className="p-6 space-y-4">
            <div>
              <label className="font-label-caps text-on-surface text-xs block mb-1.5 uppercase">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg p-3 text-sm focus:border-primary outline-none"
                required
              />
            </div>

            <div>
              <label className="font-label-caps text-on-surface text-xs block mb-1.5 uppercase">Professional Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg p-3 text-sm focus:border-primary outline-none"
                required
              />
            </div>

            <div>
              <label className="font-label-caps text-on-surface text-xs block mb-1.5 uppercase">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg p-3 text-sm focus:border-primary outline-none"
                required
              />
            </div>

            <div className="pt-4 border-t border-outline-variant flex justify-between items-center">
              {savedMessage ? (
                <span className="text-primary font-bold text-xs flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] fill-icon">check_circle</span>
                  Settings Saved!
                </span>
              ) : <div></div>}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={closeSettings}
                  className="px-4 py-2 border border-outline-variant rounded-lg font-label-caps uppercase text-xs hover:bg-surface-container-low"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary-container text-on-primary rounded-lg font-label-caps uppercase text-xs hover:bg-primary transition-colors font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Tab 2: Subscription & Billing */}
        {activeTab === 'subscription' && (
          <div className="p-6 space-y-5">
            <div className="border border-outline-variant rounded-2xl p-5 bg-surface-container-low">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <span className="font-label-caps text-[11px] uppercase tracking-wider text-on-surface-variant block">
                    Current Plan
                  </span>
                  <h4 className="font-headline-sm text-lg font-bold text-on-surface">
                    LEVELUP Membership
                  </h4>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold ${
                  isSubActive
                    ? 'bg-primary-fixed text-on-primary-fixed'
                    : 'bg-error-container text-on-error-container'
                }`}>
                  {isSubActive ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>

              <div className="flex items-baseline gap-1 my-3">
                <span className="font-display-lg text-3xl font-bold text-on-surface">₹129</span>
                <span className="text-xs text-on-surface-variant">/ month</span>
              </div>

              <p className="text-xs text-on-surface-variant leading-relaxed">
                Full unrestricted access to Fitness OS, Nutrition Planner, ATS Resume Builder, Student OS, Creator Studio, and Gemini AI.
              </p>

              <div className="mt-4 pt-3 border-t border-outline-variant/60 flex justify-between text-xs text-on-surface-variant">
                <span>Next Billing Date:</span>
                <span className="font-medium text-on-surface">
                  {state.subscription?.nextBillingDate || 'Nov 1, 2026'}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2 space-y-3">
              {isSubActive ? (
                <button
                  type="button"
                  onClick={cancelSubscription}
                  className="w-full py-2.5 px-4 border border-error/30 text-error rounded-xl font-label-caps uppercase text-xs hover:bg-error-container/20 transition-colors"
                >
                  Cancel Membership
                </button>
              ) : (
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={subscribeUser}
                    className="flex-1 py-3 px-4 bg-primary-container text-on-primary rounded-xl font-label-caps uppercase text-xs font-bold hover:bg-primary transition-colors"
                  >
                    Reactivate (₹129/mo)
                  </button>
                  <Link
                    to="/checkout"
                    onClick={closeSettings}
                    className="flex-1 py-3 px-4 border border-primary text-primary text-center rounded-xl font-label-caps uppercase text-xs font-bold hover:bg-surface-container-high transition-colors"
                  >
                    Checkout Page
                  </Link>
                </div>
              )}

              <p className="text-center text-[11px] text-on-surface-variant">
                Need invoice receipt? Contact billing@levelup.app
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
