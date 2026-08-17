export interface UserProfile {
  name: string;
  email: string;
  title: string;
  avatar: string;
  selectedFocus: string[];
}

export interface FitnessData {
  weight: number;
  targetWeight: number;
  weightHistory: { date: string; weight: number }[];
  streak: number;
  weeklyWorkoutsCount: number;
  weeklyWorkoutsTarget: number;
  proteinCurrent: number;
  proteinTarget: number;
  caloriesCurrent: number;
  caloriesTarget: number;
  todaysProtocol: {
    title: string;
    duration: string;
    intensity: string;
    exercises: {
      id: string;
      name: string;
      setsReps: string;
      completed: boolean;
      weightUsed?: string;
    }[];
  };
  weeklySchedule: {
    id: string;
    day: string;
    name: string;
    isToday?: boolean;
    isRest?: boolean;
    exercises: { name: string; setsReps: string }[];
  }[];
}

export interface ExperienceEntry {
  id: string;
  company: string;
  role: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  currentJob?: boolean;
  period?: string;
  description?: string;
  bullets: string[];
}

export interface ProjectEntry {
  id: string;
  name: string;
  role?: string;
  description: string;
  technologies: string[];
  url?: string;
}

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
}

export interface CertificationEntry {
  id: string;
  name: string;
  issuer: string;
  date?: string;
  url?: string;
}

export interface AchievementEntry {
  id: string;
  title: string;
  description: string;
  date?: string;
}

export interface ResumeData {
  personal: {
    firstName: string;
    lastName: string;
    title: string;
    email: string;
    phone: string;
    location: string;
    website?: string;
    linkedin?: string;
    github?: string;
  };
  summary: string;
  experience: ExperienceEntry[];
  projects: ProjectEntry[];
  education: EducationEntry[];
  skills: string[];
  certifications: CertificationEntry[];
  achievements: AchievementEntry[];
  template: 'minimal' | 'professional' | 'tech' | 'modern';
}

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  location: string;
  salary?: string;
  date: string;
  stage: 'Saved' | 'Applied' | 'Shortlisted' | 'Interview' | 'Offer';
  notes?: string;
}

export interface TimeBlock {
  id: string;
  hour: number;
  title: string;
  category: 'Deep Work' | 'Meeting' | 'Workout' | 'Study' | 'Personal' | 'Routine';
  colorClass?: string;
  durationHours?: number;
}

export interface PriorityTask {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: string;
  priority?: 'High' | 'Medium' | 'Low';
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  streak: number;
  completedToday: boolean;
}

export interface Assignment {
  id: string;
  subject: string;
  task: string;
  status: 'In Progress' | 'Completed' | 'Pending Review';
  dueDate: string;
}

export interface ContentPost {
  id: string;
  day: number;
  title: string;
  platform: 'X' | 'YouTube' | 'LinkedIn' | 'TikTok' | 'Blog';
  status: 'Draft' | 'Scheduled' | 'Published';
  colorTag?: string;
}

export interface BrandKit {
  primaryLogoName: string;
  logomarkName: string;
  colors: { name: string; hex: string }[];
  displayFont: string;
  headlineFont: string;
  bodyFont: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  type: 'workout' | 'task' | 'career' | 'system';
}

export interface UserSubscription {
  status: 'active' | 'inactive' | 'trial';
  plan: 'LEVELUP_MONTHLY';
  amount: number;
  currency: string;
  startDate?: string;
  nextBillingDate?: string;
}

// Portfolio Types
export type PortfolioTemplate = 'minimal' | 'designer' | 'developer' | 'creative' | 'professional' | 'editorial';

export interface PortfolioHero {
  name: string;
  title: string;
  introduction: string;
  tagline?: string;
  profileImage: string;
  ctaText: string;
  ctaLink: string;
}

export interface PortfolioAbout {
  heading: string;
  bio: string;
  skills: string[];
  yearsOfExperience: number;
  location: string;
}

export interface PortfolioCaseStudy {
  problem?: string;
  research?: string;
  process?: string;
  wireframes?: string;
  design?: string;
  solution?: string;
  results?: string;
  learnings?: string;
}

export interface PortfolioProject {
  id: string;
  name: string;
  description: string;
  role: string;
  tools: string[];
  image: string;
  additionalImages?: string[];
  projectUrl?: string;
  caseStudyUrl?: string;
  caseStudy?: PortfolioCaseStudy;
}

export interface PortfolioExperience {
  id: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  currentPosition: boolean;
  description: string;
}

export interface PortfolioEducation {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface PortfolioService {
  id: string;
  title: string;
  description: string;
  icon?: string;
}

export interface PortfolioTestimonial {
  id: string;
  clientName: string;
  role: string;
  company: string;
  testimonial: string;
  profileImage?: string;
}

export interface PortfolioContact {
  email: string;
  phone: string;
  location: string;
  contactCta: string;
}

export interface PortfolioSocialLinks {
  linkedin?: string;
  github?: string;
  instagram?: string;
  behance?: string;
  dribbble?: string;
  x?: string;
  youtube?: string;
}

export interface PortfolioDesign {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontHeading: string;
  fontBody: string;
  buttonStyle: 'pill' | 'rounded' | 'square' | 'minimal';
  borderRadius: string;
  spacing: 'compact' | 'normal' | 'spacious';
  layoutStyle: 'standard' | 'asymmetric' | 'grid';
  mode: 'light' | 'dark';
}

export type PortfolioSectionType = 'hero' | 'about' | 'skills' | 'projects' | 'experience' | 'education' | 'services' | 'testimonials' | 'contact';

export interface PortfolioSectionConfig {
  id: PortfolioSectionType;
  name: string;
  enabled: boolean;
  order: number;
}

export interface PortfolioSettings {
  slug: string;
  seoTitle: string;
  seoDescription: string;
  socialPreviewImage?: string;
  favicon?: string;
  customDomain?: string;
  removeBranding?: boolean;
}

export interface PortfolioAnalytics {
  views: number;
  uniqueVisitors: number;
  ctaClicks: number;
}

export interface PortfolioItem {
  id: string;
  userId: string;
  name: string;
  template: PortfolioTemplate;
  status: 'published' | 'draft';
  lastUpdated: string;
  hero: PortfolioHero;
  about: PortfolioAbout;
  projects: PortfolioProject[];
  experience: PortfolioExperience[];
  education: PortfolioEducation[];
  services: PortfolioService[];
  testimonials: PortfolioTestimonial[];
  contact: PortfolioContact;
  social: PortfolioSocialLinks;
  design: PortfolioDesign;
  sections: PortfolioSectionConfig[];
  settings: PortfolioSettings;
  analytics: PortfolioAnalytics;
}

export interface AppState {
  profile: UserProfile;
  subscription: UserSubscription;
  fitness: FitnessData;
  career: {
    resume: ResumeData;
    jobs: JobApplication[];
    portfolios?: PortfolioItem[];
    activePortfolioId?: string;
  };
  planner: {
    timeBlocks: TimeBlock[];
    priorities: PriorityTask[];
    habits: Habit[];
  };
  student: {
    milestoneDays: number;
    milestoneName: string;
    milestoneSubject: string;
    milestoneProgress: number;
    assignments: Assignment[];
    studyBlocks: { time: string; title: string }[];
  };
  creator: {
    month: string;
    year: number;
    posts: ContentPost[];
    brandKit: BrandKit;
  };
  finance: FinanceData;
  notifications: NotificationItem[];
}

export type ExpenseCategory = 'Food' | 'Travel' | 'Education' | 'Shopping' | 'Subscriptions' | 'Other';

export interface ExpenseItem {
  id: string;
  name: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  notes?: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  notes?: string;
}

export interface FinanceData {
  totalIncome: number;
  monthlyBudget: number;
  expenses: ExpenseItem[];
  savingsGoals: SavingsGoal[];
}
