export const navigationSections = [
  {
    id: 'home',
    title: 'HOME',
    items: [
      { id: 'home', label: 'Home', path: '/dashboard', icon: 'Home' },
      { id: 'my-learning', label: 'My Learning', path: '/courses', icon: 'GraduationCap' },
    ],
  },
  {
    id: 'my-sets',
    title: 'MY SETS',
    items: [
      {
        id: 'subjects-group',
        label: 'Subjects',
        icon: 'BookOpen',
        path: '/courses',
        children: [
          { id: 'sub-java', label: 'Java', path: '/subjects/java', icon: 'Code2' },
          { id: 'sub-dbms', label: 'DBMS', path: '/subjects/dbms', icon: 'Database' },
          { id: 'sub-cn', label: 'Computer Networks', path: '/subjects/computer-networks', icon: 'Network' },
          { id: 'sub-se', label: 'Software Engineering', path: '/subjects/software-engineering', icon: 'Layers3' },
        ],
      },
    ],
  },
  {
    id: 'extra-curriculum',
    title: 'EXTRA-CURRICULUM',
    items: [
      { id: 'extra-python', label: 'Python', path: '/subjects/python', icon: 'Terminal' },
      { id: 'extra-aws', label: 'AWS', path: '/subjects/aws', icon: 'Cloud' },
      { id: 'extra-git', label: 'Git', path: '/subjects/git', icon: 'GitBranch' },
    ],
  },
  {
    id: 'learning-tools',
    title: 'LEARNING TOOLS',
    items: [
      { id: 'ai-tutor', label: 'AI Tutor', path: '/ai-tutor', icon: 'Bot' },
      { id: 'video-lessons', label: 'Video Lessons', path: '/video-lessons', icon: 'PlayCircle' },
      { id: 'podcast', label: 'Podcast', path: '/podcast', icon: 'Headphones' },
      { id: 'mind-maps', label: 'Mind Maps', path: '/mind-maps', icon: 'GitFork' },
      { id: 'flashcards', label: 'Flashcards', path: '/flashcards', icon: 'Layers' },
    ],
  },
  {
    id: 'progress-settings',
    title: 'PROGRESS & SETTINGS',
    items: [
      { id: 'progress-insights', label: 'Progress & Insights', path: '/progress-insights', icon: 'BarChart3' },
      { id: 'it-career-paths', label: 'IT Career Paths', path: '/career-paths', icon: 'Compass' },
      { id: 'settings', label: 'Settings', path: '/settings', icon: 'Settings' },
    ],
  },
];

export const allNavItems = navigationSections.flatMap((section) =>
  section.items.flatMap((item) => {
    const base = { ...item, sectionTitle: section.title };
    if (item.children) {
      return [
        base,
        ...item.children.map((ch) => ({ ...ch, sectionTitle: `${section.title} • ${item.label}` })),
      ];
    }
    return [base];
  })
);
