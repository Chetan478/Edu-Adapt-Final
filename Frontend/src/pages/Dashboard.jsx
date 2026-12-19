import WelcomeBanner from '../components/dashboard/WelcomeBanner';
import ContinueLearningSection from '../components/dashboard/ContinueLearningSection';
import MySubjectsSection from '../components/dashboard/MySubjectsSection';
import QuickActionsCard from '../components/dashboard/QuickActionsCard';
import TodaysPlanCard from '../components/dashboard/TodaysPlanCard';
import StudyProgressCard from '../components/dashboard/StudyProgressCard';
import LearningStreakCard from '../components/dashboard/LearningStreakCard';
import AIAssistantWidget from '../components/dashboard/AIAssistantWidget';
import RecommendedSection from '../components/dashboard/RecommendedSection';

export default function Dashboard() {
  return (
    <div className="dashboard-grid">
      <div className="dashboard-main-col">
        <WelcomeBanner />
        <ContinueLearningSection />
        <MySubjectsSection />
        <div className="dashboard-bottom-split">
          <AIAssistantWidget />
          <RecommendedSection />
        </div>
      </div>

      <div className="dashboard-side-col">
        <TodaysPlanCard />
        <QuickActionsCard />
        <StudyProgressCard />
        <LearningStreakCard />
      </div>
    </div>
  );
}
