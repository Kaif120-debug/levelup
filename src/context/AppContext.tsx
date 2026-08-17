import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppState, JobApplication, PriorityTask, TimeBlock, Assignment, ContentPost, BrandKit, PortfolioItem, PortfolioTemplate, ExpenseItem, SavingsGoal } from '../types';
import { initialAppState } from '../data/initialData';

interface AppContextType {
  state: AppState;
  updateProfile: (profile: Partial<AppState['profile']>) => void;
  updateWeight: (weight: number) => void;
  updateProtein: (protein: number) => void;
  toggleExercise: (exerciseId: string) => void;
  startCustomWorkout: (workout: { title: string; duration: string; exercises: { name: string; setsReps: string }[] }) => void;
  updateResume: (resume: AppState['career']['resume']) => void;
  addJob: (job: Omit<JobApplication, 'id'>) => void;
  updateJobStage: (id: string, stage: JobApplication['stage']) => void;
  deleteJob: (id: string) => void;

  // Portfolio Website Builder Methods
  createPortfolio: (template?: PortfolioTemplate, name?: string) => string;
  updatePortfolio: (id: string, updates: Partial<PortfolioItem>) => void;
  duplicatePortfolio: (id: string) => string;
  deletePortfolio: (id: string) => void;
  publishPortfolio: (id: string) => void;
  unpublishPortfolio: (id: string) => void;
  setActivePortfolio: (id: string) => void;

  // Finance Methods
  updateTotalIncome: (amount: number) => void;
  updateMonthlyBudget: (amount: number) => void;
  deleteMonthlyBudget: () => void;
  addExpense: (expense: Omit<ExpenseItem, 'id'>) => void;
  updateExpense: (id: string, updates: Partial<ExpenseItem>) => void;
  deleteExpense: (id: string) => void;
  addSavingsGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  updateSavingsGoal: (id: string, updates: Partial<SavingsGoal>) => void;
  addMoneyToGoal: (id: string, amount: number) => void;
  deleteSavingsGoal: (id: string) => void;

  addTimeBlock: (block: Omit<TimeBlock, 'id'>) => void;
  deleteTimeBlock: (id: string) => void;
  togglePriority: (id: string) => void;
  addPriority: (title: string, priority?: 'High' | 'Medium' | 'Low') => void;
  toggleHabit: (id: string) => void;
  addAssignment: (assignment: Omit<Assignment, 'id'>) => void;
  updateAssignmentStatus: (id: string, status: Assignment['status']) => void;
  addPost: (post: Omit<ContentPost, 'id'>) => void;
  updateBrandKit: (brandKit: Partial<BrandKit>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  
  // Modals & UI States
  isAIModalOpen: boolean;
  aiModalInitialPrompt: string;
  openAIModal: (prompt?: string) => void;
  closeAIModal: () => void;
  
  isNotificationsOpen: boolean;
  toggleNotifications: () => void;
  closeNotifications: () => void;

  isSettingsOpen: boolean;
  toggleSettings: () => void;
  closeSettings: () => void;

  // Subscription Actions
  subscribeUser: () => void;
  cancelSubscription: () => void;

  // AI Actions
  aiInsights: { insight: string; actionLabel: string; actionLink: string; tip: string };
  isGeneratingInsights: boolean;
  refreshInsights: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'levelup_app_state_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...initialAppState,
          ...parsed,
          profile: { ...initialAppState.profile, ...(parsed.profile || {}) },
          subscription: {
            ...initialAppState.subscription,
            ...(parsed.subscription || {}),
          },
          career: {
            ...initialAppState.career,
            ...(parsed.career || {}),
            resume: {
              ...initialAppState.career.resume,
              ...(parsed.career?.resume || {}),
              personal: {
                ...initialAppState.career.resume.personal,
                ...(parsed.career?.resume?.personal || {}),
              },
              experience: parsed.career?.resume?.experience || initialAppState.career.resume.experience,
              projects: parsed.career?.resume?.projects || initialAppState.career.resume.projects,
              education: parsed.career?.resume?.education || initialAppState.career.resume.education,
              skills: parsed.career?.resume?.skills || initialAppState.career.resume.skills,
              certifications: parsed.career?.resume?.certifications || initialAppState.career.resume.certifications,
              achievements: parsed.career?.resume?.achievements || initialAppState.career.resume.achievements,
              template: parsed.career?.resume?.template || initialAppState.career.resume.template || 'minimal',
            },
            portfolios: (parsed.career?.portfolios && parsed.career.portfolios.length > 0)
              ? parsed.career.portfolios
              : initialAppState.career.portfolios,
            activePortfolioId: parsed.career?.activePortfolioId || initialAppState.career.activePortfolioId || 'port-1',
          },
          fitness: {
            ...initialAppState.fitness,
            ...(parsed.fitness || {}),
          },
          finance: {
            ...initialAppState.finance,
            ...(parsed.finance || {}),
            expenses: (parsed.finance?.expenses && parsed.finance.expenses.length > 0)
              ? parsed.finance.expenses
              : initialAppState.finance.expenses,
            savingsGoals: (parsed.finance?.savingsGoals && parsed.finance.savingsGoals.length > 0)
              ? parsed.finance.savingsGoals
              : initialAppState.finance.savingsGoals,
          },
        };
      }
    } catch (e) {
      console.warn('Could not read saved state:', e);
    }
    return initialAppState;
  });

  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [aiModalInitialPrompt, setAiModalInitialPrompt] = useState('');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [aiInsights, setAiInsights] = useState({
    insight: "You have a 2-hour block open. I recommend using 45 mins to draft your resume and review Q4 strategy.",
    actionLabel: "Start Draft",
    actionLink: "/career",
    tip: "Protein intake is at 75% of your target. Add a quick snack to reach 160g.",
  });
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);

  // Sync state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not save state:', e);
    }
  }, [state]);

  // Sync state to server if available
  useEffect(() => {
    fetch('/api/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    }).catch(() => {
      // offline / client-first fallback
    });
  }, [state]);

  const updateProfile = (profileUpdate: Partial<AppState['profile']>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...profileUpdate },
    }));
  };

  const updateWeight = (newWeight: number) => {
    const today = new Date().toISOString().split('T')[0];
    setState((prev) => ({
      ...prev,
      fitness: {
        ...prev.fitness,
        weight: newWeight,
        weightHistory: [
          ...prev.fitness.weightHistory.filter((h) => h.date !== today),
          { date: today, weight: newWeight },
        ],
      },
    }));
  };

  const updateProtein = (protein: number) => {
    setState((prev) => ({
      ...prev,
      fitness: {
        ...prev.fitness,
        proteinCurrent: protein,
      },
    }));
  };

  const toggleExercise = (exerciseId: string) => {
    setState((prev) => ({
      ...prev,
      fitness: {
        ...prev.fitness,
        todaysProtocol: {
          ...prev.fitness.todaysProtocol,
          exercises: prev.fitness.todaysProtocol.exercises.map((ex) =>
            ex.id === exerciseId ? { ...ex, completed: !ex.completed } : ex
          ),
        },
      },
    }));
  };

  const startCustomWorkout = (workout: { title: string; duration: string; exercises: { name: string; setsReps: string }[] }) => {
    setState((prev) => ({
      ...prev,
      fitness: {
        ...prev.fitness,
        todaysProtocol: {
          title: workout.title,
          duration: workout.duration,
          intensity: 'High Intensity',
          exercises: workout.exercises.map((e, idx) => ({
            id: `gen-ex-${idx}-${Date.now()}`,
            name: e.name,
            setsReps: e.setsReps,
            completed: false,
          })),
        },
        weeklyWorkoutsCount: Math.min(prev.fitness.weeklyWorkoutsTarget, prev.fitness.weeklyWorkoutsCount + 1),
      },
    }));
  };

  const updateResume = (resume: AppState['career']['resume']) => {
    setState((prev) => ({
      ...prev,
      career: {
        ...prev.career,
        resume,
      },
    }));
  };

  const addJob = (job: Omit<JobApplication, 'id'>) => {
    const newJob: JobApplication = {
      ...job,
      id: `job-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      career: {
        ...prev.career,
        jobs: [newJob, ...prev.career.jobs],
      },
    }));
  };

  const updateJobStage = (id: string, stage: JobApplication['stage']) => {
    setState((prev) => ({
      ...prev,
      career: {
        ...prev.career,
        jobs: prev.career.jobs.map((j) => (j.id === id ? { ...j, stage } : j)),
      },
    }));
  };

  const deleteJob = (id: string) => {
    setState((prev) => ({
      ...prev,
      career: {
        ...prev.career,
        jobs: prev.career.jobs.filter((j) => j.id !== id),
      },
    }));
  };

  // ==========================================
  // PORTFOLIO WEBSITE BUILDER METHODS
  // ==========================================
  const createPortfolio = (template: PortfolioTemplate = 'minimal', name?: string): string => {
    const newId = `port-${Date.now()}`;
    const defaultSlug = (name || state.profile.name || 'portfolio')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const newPortfolio: PortfolioItem = {
      id: newId,
      userId: 'user-1',
      name: name || `${state.profile.name || 'My'} Portfolio`,
      template,
      status: 'draft',
      lastUpdated: 'Just now',
      hero: {
        name: state.profile.name || 'Alexander Chen',
        title: state.profile.title || 'Product Designer & Engineer',
        introduction: 'I build refined digital products, design systems, and responsive web applications.',
        tagline: 'Bridging aesthetic craft with architectural engineering.',
        profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
        ctaText: 'View My Work',
        ctaLink: '#projects',
      },
      about: {
        heading: 'Crafting Digital Experiences with Intent',
        bio: 'Passionate about building fast, accessible, and intuitive software solutions. Experienced in partnering with product and engineering teams to transform ambitious visions into shipped reality.',
        skills: ['UI/UX Design', 'Design Systems', 'React', 'TypeScript', 'Tailwind CSS', 'Figma', 'User Research'],
        yearsOfExperience: 5,
        location: 'San Francisco, CA',
      },
      projects: [
        {
          id: `proj-${Date.now()}-1`,
          name: 'Flagship Platform Overhaul',
          role: 'Lead Designer & Developer',
          description: 'A complete redesign of the core workspace interface, improving task throughput and user engagement.',
          tools: ['Figma', 'React', 'Tailwind CSS'],
          image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
          projectUrl: 'https://example.com',
          caseStudy: {
            problem: 'Legacy navigation resulted in high bounce rates and user confusion.',
            research: 'Interviewed 12 power users to uncover high-frequency interaction bottlenecks.',
            process: 'Built low-fidelity interactive mockups followed by a tokenized React component library.',
            wireframes: 'Tested 3 distinct spatial hierarchies with clickable prototype sprints.',
            design: 'Applied clean high-contrast typography and subtle elevation cues.',
            solution: 'Delivered a streamlined, responsive workspace with instant search and keyboard shortcuts.',
            results: '32% lift in retention and 45% faster task completion.',
            learnings: 'Early user validation prevents weeks of unnecessary architectural refactoring.',
          },
        },
      ],
      experience: [
        {
          id: `exp-${Date.now()}-1`,
          company: 'Nexus Tech',
          role: state.profile.title || 'Product Designer',
          location: 'San Francisco, CA',
          startDate: '2022',
          endDate: 'Present',
          currentPosition: true,
          description: 'Leading product design and front-end interface development for enterprise web applications.',
        },
      ],
      education: [
        {
          id: `edu-${Date.now()}-1`,
          institution: 'University of California',
          degree: 'Bachelor of Science',
          field: 'Computer Science & HCI',
          startDate: '2016',
          endDate: '2020',
          description: 'Focused on human-computer interaction, web technologies, and cognitive systems.',
        },
      ],
      services: [
        {
          id: `serv-${Date.now()}-1`,
          title: 'UI/UX & Product Design',
          description: 'End-to-end design from user research and wireframing to high-fidelity design systems.',
          icon: 'devices',
        },
        {
          id: `serv-${Date.now()}-2`,
          title: 'Frontend Development',
          description: 'Modern, responsive web applications built with React, TypeScript, and Tailwind CSS.',
          icon: 'code',
        },
      ],
      testimonials: [
        {
          id: `test-${Date.now()}-1`,
          clientName: 'Elena Rostova',
          role: 'VP of Product',
          company: 'Nexus Tech',
          testimonial: 'Exceptional attention to detail and design rigor. A true partner from conception to delivery.',
          profileImage: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
        },
      ],
      contact: {
        email: state.profile.email || 'hello@example.com',
        phone: '+1 (555) 019-2834',
        location: 'San Francisco, CA',
        contactCta: "Let's build something remarkable together.",
      },
      social: {
        linkedin: 'https://linkedin.com',
        github: 'https://github.com',
        x: 'https://x.com',
      },
      design: {
        primaryColor: template === 'developer' ? '#10B981' : template === 'creative' ? '#E11D48' : template === 'editorial' ? '#0F172A' : '#2D4B3E',
        secondaryColor: '#C48A44',
        backgroundColor: template === 'developer' ? '#0F172A' : '#FBF9F5',
        textColor: template === 'developer' ? '#F8FAFC' : '#1F2421',
        fontHeading: template === 'editorial' ? 'Playfair Display' : template === 'developer' ? 'JetBrains Mono' : 'Newsreader',
        fontBody: template === 'developer' ? 'JetBrains Mono' : 'Plus Jakarta Sans',
        buttonStyle: template === 'minimal' ? 'minimal' : template === 'creative' ? 'rounded' : 'pill',
        borderRadius: '12px',
        spacing: 'normal',
        layoutStyle: 'standard',
        mode: template === 'developer' ? 'dark' : 'light',
      },
      sections: [
        { id: 'hero', name: 'Hero Header', enabled: true, order: 1 },
        { id: 'about', name: 'About & Bio', enabled: true, order: 2 },
        { id: 'skills', name: 'Skills & Stack', enabled: true, order: 3 },
        { id: 'projects', name: 'Featured Projects', enabled: true, order: 4 },
        { id: 'experience', name: 'Experience Timeline', enabled: true, order: 5 },
        { id: 'education', name: 'Education', enabled: true, order: 6 },
        { id: 'services', name: 'Services Offered', enabled: true, order: 7 },
        { id: 'testimonials', name: 'Client Testimonials', enabled: true, order: 8 },
        { id: 'contact', name: 'Contact & Socials', enabled: true, order: 9 },
      ],
      settings: {
        slug: `${defaultSlug}-${Date.now().toString().slice(-4)}`,
        seoTitle: `${name || state.profile.name} — Portfolio`,
        seoDescription: `Portfolio website of ${name || state.profile.name}, showcasing design and engineering works.`,
        favicon: '💼',
        removeBranding: false,
      },
      analytics: {
        views: 0,
        uniqueVisitors: 0,
        ctaClicks: 0,
      },
    };

    setState((prev) => ({
      ...prev,
      career: {
        ...prev.career,
        portfolios: [newPortfolio, ...(prev.career.portfolios || [])],
        activePortfolioId: newId,
      },
    }));

    return newId;
  };

  const updatePortfolio = (id: string, updates: Partial<PortfolioItem>) => {
    setState((prev) => ({
      ...prev,
      career: {
        ...prev.career,
        portfolios: (prev.career.portfolios || []).map((p) =>
          p.id === id ? { ...p, ...updates, lastUpdated: 'Just now' } : p
        ),
      },
    }));
  };

  const duplicatePortfolio = (id: string): string => {
    const original = (state.career.portfolios || []).find((p) => p.id === id);
    if (!original) return '';
    const newId = `port-${Date.now()}`;
    const duplicated: PortfolioItem = {
      ...JSON.parse(JSON.stringify(original)),
      id: newId,
      name: `${original.name} (Copy)`,
      status: 'draft',
      lastUpdated: 'Just now',
      settings: {
        ...original.settings,
        slug: `${original.settings.slug}-copy-${Date.now().toString().slice(-4)}`,
      },
      analytics: { views: 0, uniqueVisitors: 0, ctaClicks: 0 },
    };

    setState((prev) => ({
      ...prev,
      career: {
        ...prev.career,
        portfolios: [duplicated, ...(prev.career.portfolios || [])],
        activePortfolioId: newId,
      },
    }));
    return newId;
  };

  const deletePortfolio = (id: string) => {
    setState((prev) => {
      const remaining = (prev.career.portfolios || []).filter((p) => p.id !== id);
      return {
        ...prev,
        career: {
          ...prev.career,
          portfolios: remaining,
          activePortfolioId: remaining.length > 0 ? remaining[0].id : undefined,
        },
      };
    });
  };

  const publishPortfolio = (id: string) => {
    updatePortfolio(id, { status: 'published' });
  };

  const unpublishPortfolio = (id: string) => {
    updatePortfolio(id, { status: 'draft' });
  };

  const setActivePortfolio = (id: string) => {
    setState((prev) => ({
      ...prev,
      career: {
        ...prev.career,
        activePortfolioId: id,
      },
    }));
  };

  const addTimeBlock = (block: Omit<TimeBlock, 'id'>) => {
    const newBlock: TimeBlock = {
      ...block,
      id: `tb-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      planner: {
        ...prev.planner,
        timeBlocks: [...prev.planner.timeBlocks, newBlock],
      },
    }));
  };

  const deleteTimeBlock = (id: string) => {
    setState((prev) => ({
      ...prev,
      planner: {
        ...prev.planner,
        timeBlocks: prev.planner.timeBlocks.filter((b) => b.id !== id),
      },
    }));
  };

  const togglePriority = (id: string) => {
    setState((prev) => ({
      ...prev,
      planner: {
        ...prev.planner,
        priorities: prev.planner.priorities.map((p) =>
          p.id === id ? { ...p, completed: !p.completed } : p
        ),
      },
    }));
  };

  const addPriority = (title: string, priority: 'High' | 'Medium' | 'Low' = 'Medium') => {
    const newTask: PriorityTask = {
      id: `p-${Date.now()}`,
      title,
      completed: false,
      priority,
      dueDate: 'Today',
    };
    setState((prev) => ({
      ...prev,
      planner: {
        ...prev.planner,
        priorities: [newTask, ...prev.planner.priorities],
      },
    }));
  };

  const toggleHabit = (id: string) => {
    setState((prev) => ({
      ...prev,
      planner: {
        ...prev.planner,
        habits: prev.planner.habits.map((h) => {
          if (h.id === id) {
            const nextCompleted = !h.completedToday;
            return {
              ...h,
              completedToday: nextCompleted,
              streak: nextCompleted ? h.streak + 1 : Math.max(0, h.streak - 1),
            };
          }
          return h;
        }),
      },
    }));
  };

  const addAssignment = (assignment: Omit<Assignment, 'id'>) => {
    const newAs: Assignment = {
      ...assignment,
      id: `as-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      student: {
        ...prev.student,
        assignments: [newAs, ...prev.student.assignments],
      },
    }));
  };

  const updateAssignmentStatus = (id: string, status: Assignment['status']) => {
    setState((prev) => ({
      ...prev,
      student: {
        ...prev.student,
        assignments: prev.student.assignments.map((a) =>
          a.id === id ? { ...a, status } : a
        ),
      },
    }));
  };

  const addPost = (post: Omit<ContentPost, 'id'>) => {
    const newPost: ContentPost = {
      ...post,
      id: `cp-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      creator: {
        ...prev.creator,
        posts: [...prev.creator.posts, newPost],
      },
    }));
  };

  const updateBrandKit = (brandKitUpdate: Partial<BrandKit>) => {
    setState((prev) => ({
      ...prev,
      creator: {
        ...prev.creator,
        brandKit: {
          ...prev.creator.brandKit,
          ...brandKitUpdate,
        },
      },
    }));
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  };

  const clearNotifications = () => {
    setState((prev) => ({
      ...prev,
      notifications: [],
    }));
  };

  const openAIModal = (prompt: string = '') => {
    setAiModalInitialPrompt(prompt);
    setIsAIModalOpen(true);
  };

  const closeAIModal = () => {
    setIsAIModalOpen(false);
    setAiModalInitialPrompt('');
  };

  const toggleNotifications = () => setIsNotificationsOpen((prev) => !prev);
  const closeNotifications = () => setIsNotificationsOpen(false);

  const toggleSettings = () => setIsSettingsOpen((prev) => !prev);
  const closeSettings = () => setIsSettingsOpen(false);

  const subscribeUser = () => {
    const today = new Date().toISOString().split('T')[0];
    const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    setState((prev) => ({
      ...prev,
      subscription: {
        status: 'active',
        plan: 'LEVELUP_MONTHLY',
        amount: 129,
        currency: 'INR',
        startDate: today,
        nextBillingDate: nextMonth,
      },
    }));
  };

  const cancelSubscription = () => {
    setState((prev) => ({
      ...prev,
      subscription: {
        ...(prev.subscription || {
          plan: 'LEVELUP_MONTHLY',
          amount: 129,
          currency: 'INR',
        }),
        status: 'inactive',
      },
    }));
  };

  // Finance Handlers
  const updateTotalIncome = (amount: number) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...(prev.finance || initialAppState.finance),
        totalIncome: amount,
      },
    }));
  };

  const updateMonthlyBudget = (amount: number) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...(prev.finance || initialAppState.finance),
        monthlyBudget: amount,
      },
    }));
  };

  const deleteMonthlyBudget = () => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...(prev.finance || initialAppState.finance),
        monthlyBudget: 0,
      },
    }));
  };

  const addExpense = (expense: Omit<ExpenseItem, 'id'>) => {
    const newId = `exp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newExpense: ExpenseItem = {
      ...expense,
      id: newId,
    };
    setState((prev) => ({
      ...prev,
      finance: {
        ...(prev.finance || initialAppState.finance),
        expenses: [newExpense, ...((prev.finance && prev.finance.expenses) || [])],
      },
    }));
  };

  const updateExpense = (id: string, updates: Partial<ExpenseItem>) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...(prev.finance || initialAppState.finance),
        expenses: ((prev.finance && prev.finance.expenses) || []).map((exp) =>
          exp.id === id ? { ...exp, ...updates } : exp
        ),
      },
    }));
  };

  const deleteExpense = (id: string) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...(prev.finance || initialAppState.finance),
        expenses: ((prev.finance && prev.finance.expenses) || []).filter((exp) => exp.id !== id),
      },
    }));
  };

  const addSavingsGoal = (goal: Omit<SavingsGoal, 'id'>) => {
    const newId = `goal-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newGoal: SavingsGoal = {
      ...goal,
      id: newId,
    };
    setState((prev) => ({
      ...prev,
      finance: {
        ...(prev.finance || initialAppState.finance),
        savingsGoals: [...((prev.finance && prev.finance.savingsGoals) || []), newGoal],
      },
    }));
  };

  const updateSavingsGoal = (id: string, updates: Partial<SavingsGoal>) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...(prev.finance || initialAppState.finance),
        savingsGoals: ((prev.finance && prev.finance.savingsGoals) || []).map((goal) =>
          goal.id === id ? { ...goal, ...updates } : goal
        ),
      },
    }));
  };

  const addMoneyToGoal = (id: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...(prev.finance || initialAppState.finance),
        savingsGoals: ((prev.finance && prev.finance.savingsGoals) || []).map((goal) =>
          goal.id === id ? { ...goal, currentAmount: goal.currentAmount + amount } : goal
        ),
      },
    }));
  };

  const deleteSavingsGoal = (id: string) => {
    setState((prev) => ({
      ...prev,
      finance: {
        ...(prev.finance || initialAppState.finance),
        savingsGoals: ((prev.finance && prev.finance.savingsGoals) || []).filter((goal) => goal.id !== id),
      },
    }));
  };

  const refreshInsights = async () => {
    setIsGeneratingInsights(true);
    try {
      const res = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userContext: {
            name: state.profile.name,
            title: state.profile.title,
            focus: state.profile.selectedFocus,
          },
        }),
      });
      const data = await res.json();
      if (data.insight) {
        setAiInsights(data);
      }
    } catch (e) {
      console.warn('Could not refresh AI insights:', e);
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  return (
    <AppContext.Provider
      value={{
        state,
        updateProfile,
        updateWeight,
        updateProtein,
        toggleExercise,
        startCustomWorkout,
        updateResume,
        addJob,
        updateJobStage,
        deleteJob,
        createPortfolio,
        updatePortfolio,
        duplicatePortfolio,
        deletePortfolio,
        publishPortfolio,
        unpublishPortfolio,
        setActivePortfolio,
        updateTotalIncome,
        updateMonthlyBudget,
        deleteMonthlyBudget,
        addExpense,
        updateExpense,
        deleteExpense,
        addSavingsGoal,
        updateSavingsGoal,
        addMoneyToGoal,
        deleteSavingsGoal,
        addTimeBlock,
        deleteTimeBlock,
        togglePriority,
        addPriority,
        toggleHabit,
        addAssignment,
        updateAssignmentStatus,
        addPost,
        updateBrandKit,
        markNotificationRead,
        clearNotifications,
        isAIModalOpen,
        aiModalInitialPrompt,
        openAIModal,
        closeAIModal,
        isNotificationsOpen,
        toggleNotifications,
        closeNotifications,
        isSettingsOpen,
        toggleSettings,
        closeSettings,
        subscribeUser,
        cancelSubscription,
        aiInsights,
        isGeneratingInsights,
        refreshInsights,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
