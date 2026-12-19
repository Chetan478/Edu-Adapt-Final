export const navigationSections = [
  {
    id: 'main-navigation',
    title: 'MAIN NAVIGATION',
    items: [
      { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard' },
      { id: 'my-courses', label: 'My Courses', path: '/courses', icon: 'GraduationCap' },
      { id: 'my-materials', label: 'My Materials', path: '/materials', icon: 'FolderOpen' },
      { id: 'ai-tutor', label: 'AI Tutor', path: '/ai-tutor', icon: 'Bot', badge: 'NEW' },
      { id: 'learn', label: 'Learn', path: '/learn', icon: 'BookOpen' },
    ],
  },
  {
    id: 'study-tools',
    title: 'STUDY TOOLS',
    items: [
      { id: 'educational-games', label: 'Educational Games', path: '/games', icon: 'Gamepad2', badge: 'NEW' },
      { id: 'study-planner', label: 'Study Planner', path: '/study-planner', icon: 'CalendarDays' },
      { id: 'ai-audio-studio', label: 'AI Audio Studio', path: '/audio-studio', icon: 'Headphones', badge: 'BETA' },
      { id: 'video-lessons', label: 'Video Lessons', path: '/video-lessons', icon: 'PlayCircle' },
      { id: 'notes-studio', label: 'Notes Studio', path: '/notes-studio', icon: 'FileText' },
      { id: 'flashcards', label: 'Flashcards', path: '/flashcards', icon: 'Layers' },
    ],
  },
  {
    id: 'progress-settings',
    title: 'PROGRESS & SETTINGS',
    items: [
      { id: 'progress-insights', label: 'Progress & Insights', path: '/progress-insights', icon: 'BarChart3' },
      { id: 'it-career-paths', label: 'IT Career Paths', path: '/career-paths', icon: 'Compass', badge: 'NEW' },
      { id: 'settings', label: 'Settings', path: '/settings', icon: 'Settings' },
    ],
  },
  {
    id: 'learning-practice',
    title: 'LEARNING & PRACTICE',
    items: [
      { id: 'quizzes-tests', label: 'Quizzes & Tests', path: '/quizzes', icon: 'ClipboardCheck' },
      { id: 'practice-lab', label: 'Practice Lab', path: '/practice-lab', icon: 'Code2', badge: 'BETA' },
      { id: 'mind-maps', label: 'Mind Maps', path: '/mind-maps', icon: 'GitBranch' },
    ],
  },
];

export const allNavItems = navigationSections.flatMap((section) =>
  section.items.map((item) => ({ ...item, sectionTitle: section.title }))
);
