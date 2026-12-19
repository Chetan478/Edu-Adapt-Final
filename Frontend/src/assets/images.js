export const images = {
  logo: '/assets/branding/eduadapt-logo.png',

  students: {
    girl: '/assets/illustrations/girl-student.png',
    boy: '/assets/illustrations/boy-student.png',
    neutral: '/assets/illustrations/neutral-student.png',
    girlHeadphones: '/assets/illustrations/girl-student-headphones.png',
    boyHeadphones: '/assets/illustrations/boy-student-headphones.png',
    girlGlasses: '/assets/illustrations/girl-student-glasses.png',
    studyDesk: '/assets/illustrations/study-desk.png',
  },

  robots: {
    waving: '/assets/illustrations/ai-robot-waving.png',
    reading: '/assets/illustrations/ai-robot-reading.png',
    graduation: '/assets/illustrations/ai-robot-graduation.png',
    laptop: '/assets/illustrations/ai-robot-laptop.png',
    thinking: '/assets/illustrations/ai-robot-thinking.png',
  },

  decorations: {
    lavenderBlob: '/assets/decorations/lavender-blob.png',
    peachBlob: '/assets/decorations/peach-blob.png',
    blueBlob: '/assets/decorations/blue-blob.png',
    purpleBlob: '/assets/decorations/purple-blob.png',
    curvedLines: '/assets/decorations/curved-lines.png',
    sparkles: '/assets/decorations/sparkles.png',
    starDecorations: '/assets/decorations/star-decorations.png',
    decorativeDots: '/assets/decorations/decorative-dots.png',
  },

  doodles: {
    paperAirplane: '/assets/doodles/paper-airplane.png',
    booksStack: '/assets/doodles/books-stack.png',
    openBook: '/assets/doodles/open-book.png',
    notebook: '/assets/doodles/notebook.png',
    clipboardChecklist: '/assets/doodles/clipboard-checklist.png',
    taskList: '/assets/doodles/task-list.png',
    lightbulb: '/assets/doodles/lightbulb.png',
    pencil: '/assets/doodles/pencil.png',
    pen: '/assets/doodles/pen.png',
    penHolder: '/assets/doodles/pen-holder.png',
    alarmClock: '/assets/doodles/alarm-clock.png',
    calendar: '/assets/doodles/calendar.png',
    graduationCap: '/assets/doodles/graduation-cap.png',
    trophy: '/assets/doodles/trophy.png',
    achievementMedal: '/assets/doodles/achievement-medal.png',
    deskLamp: '/assets/doodles/desk-lamp.png',
    miniChecklist: '/assets/doodles/mini-checklist.png',
    presentationBoard: '/assets/doodles/presentation-board.png',
    globe: '/assets/doodles/globe.png',
    studentBackpack: '/assets/doodles/student-backpack.png',
    graduationBooks: '/assets/doodles/graduation-books.png',
    coffeeMug: '/assets/doodles/coffee-mug.png',
    heartMug: '/assets/doodles/heart-mug.png',
    studyBooksStack: '/assets/doodles/study-books-stack.png',
  },

  icons: {
    programmingLaptop: '/assets/icons/programming-laptop.png',
    database: '/assets/icons/database.png',
    networkTopology: '/assets/icons/network-topology.png',
    settingsGears: '/assets/icons/settings-gears.png',
    desktopMonitor: '/assets/icons/desktop-monitor.png',
    cloudUpload: '/assets/icons/cloud-upload.png',
    securityShield: '/assets/icons/security-shield.png',
    aiChip: '/assets/icons/ai-chip.png',
    analyticsChart: '/assets/icons/analytics-chart.png',
    learningTarget: '/assets/icons/learning-target.png',
    gamingController: '/assets/icons/gaming-controller.png',
    audioHeadphones: '/assets/icons/audio-headphones.png',
    pdfFile: '/assets/icons/pdf-file.png',
    docFile: '/assets/icons/doc-file.png',
    pptFile: '/assets/icons/ppt-file.png',
    txtFile: '/assets/icons/txt-file.png',
    imageFile: '/assets/icons/image-file.png',
    videoFile: '/assets/icons/video-file.png',
    audioFile: '/assets/icons/audio-file.png',
    codeFile: '/assets/icons/code-file.png',
  },

  uiElements: {
    chatBubble: '/assets/ui-elements/chat-bubble.png',
    helpBubble: '/assets/ui-elements/help-bubble.png',
    alertBubble: '/assets/ui-elements/alert-bubble.png',
    ratingBubble: '/assets/ui-elements/rating-bubble.png',
    searchBar: '/assets/ui-elements/search-bar.png',
    questionBubble: '/assets/ui-elements/question-bubble.png',
  },
};

export const getStudentBannerIllustration = (genderPreference) => {
  switch (genderPreference) {
    case 'girl':
      return images.students.girlHeadphones;
    case 'boy':
      return images.students.boyHeadphones;
    case 'neutral':
    default:
      return images.robots.laptop;
  }
};

export const getStudentAvatarIllustration = (genderPreference) => {
  switch (genderPreference) {
    case 'girl':
      return images.students.girl;
    case 'boy':
      return images.students.boy;
    case 'neutral':
    default:
      return images.students.neutral;
  }
};
