/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { FitnessPage } from './pages/FitnessPage';
import { FitnessPlanPage } from './pages/FitnessPlanPage';
import { CareerPage } from './pages/CareerPage';
import { CareerTrackerPage } from './pages/CareerTrackerPage';
import { PlannerPage } from './pages/PlannerPage';
import { StudentPage } from './pages/StudentPage';
import { CreatorCalendarPage } from './pages/CreatorCalendarPage';
import { CreatorBrandPage } from './pages/CreatorBrandPage';
import { CareerPortfolioPage } from './pages/CareerPortfolioPage';
import { PublicPortfolioPage } from './pages/PublicPortfolioPage';
import { FinancePage } from './pages/FinancePage';
import { AIModal } from './components/AIModal';
import { NotificationsModal } from './components/NotificationsModal';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/fitness" element={<FitnessPage />} />
          <Route path="/fitness-plan" element={<FitnessPlanPage />} />
          <Route path="/career" element={<CareerPage />} />
          <Route path="/career/portfolio" element={<CareerPortfolioPage />} />
          <Route path="/portfolio" element={<CareerPortfolioPage />} />
          <Route path="/career-tracker" element={<CareerTrackerPage />} />
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/student" element={<StudentPage />} />
          <Route path="/creator-calendar" element={<CreatorCalendarPage />} />
          <Route path="/creator-brand" element={<CreatorBrandPage />} />
          <Route path="/finance" element={<FinancePage />} />
          <Route path="/p/:slug" element={<PublicPortfolioPage />} />
          <Route path="/portfolio-site/:id" element={<PublicPortfolioPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <AIModal />
        <NotificationsModal />
        <SettingsModal />
      </BrowserRouter>
    </AppProvider>
  );
}
