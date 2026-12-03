import { useCallback, useEffect, useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { NAV_MODULES } from './data/navigation';
import { DashboardOverview } from './modules/dashboard/DashboardOverview';
import { CareerDiscovery } from './modules/discovery/CareerDiscovery';
import { PlaceholderModule } from './modules/PlaceholderModule';
import { SkillGapAnalyzer } from './modules/skillgap/SkillGapAnalyzer';
import { Roadmap } from './modules/roadmap/Roadmap';
import { ProjectIdeas } from './modules/projects/ProjectIdeas';
import { CareerAgent } from './modules/agent/CareerAgent';
import { ProfessionalIdentity } from './modules/identity/ProfessionalIdentity';
import { OpportunityMatcher } from './modules/opportunities/OpportunityMatcher';
import { getHealth } from './services/apiClient';
import { loadCareerState, saveCareerState } from './services/storage';

function App() {
  const [careerState, setCareerState] = useState(() => loadCareerState());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [healthState, setHealthState] = useState({
    loading: true,
    data: null,
    error: null,
  });

  const activeModuleId = careerState.lastVisitedModule || 'dashboard';
  const activeModule = NAV_MODULES.find((m) => m.id === activeModuleId) || NAV_MODULES[0];

  const handleSelectModule = useCallback((moduleId) => {
    setCareerState((prev) => {
      const next = { ...prev, lastVisitedModule: moduleId };
      saveCareerState(next);
      return next;
    });
  }, []);

  const handleSaveDiscovery = useCallback((submittedProfile, discoveryResults) => {
    setCareerState((prev) => {
      const next = {
        ...prev,
        profile: {
          ...prev.profile,
          educationLevel: submittedProfile.educationLevel,
          degreeAndBranch: submittedProfile.degreeAndBranch,
          preferredDirection: submittedProfile.preferredDirection,
          internshipGoal: submittedProfile.internshipGoal,
          skills: submittedProfile.currentSkills,
          interests: submittedProfile.interests,
          goals: submittedProfile.internshipGoal,
        },
        discoverySchemaVersion: 3,
        discoveryResults,
      };
      saveCareerState(next);
      return next;
    });
  }, []);

  const handleSelectTargetCareer = useCallback((career) => {
    setCareerState((prev) => {
      const next = {
        ...prev,
        selectedCareer: career,
      };
      saveCareerState(next);
      return next;
    });
  }, []);

  const handleToggleTask = useCallback((taskId) => {
    setCareerState((prev) => {
      const progress = { ...(prev.roadmapProgress || {}) };
      progress[taskId] = !progress[taskId];
      const next = { ...prev, roadmapProgress: progress };
      saveCareerState(next);
      return next;
    });
  }, []);

  const handleAddProject = useCallback((project) => {
    setCareerState((prev) => {
      const list = prev.portfolioProjects || [];
      if (list.some((p) => p.id === project.id)) return prev;
      const next = { ...prev, portfolioProjects: [...list, project] };
      saveCareerState(next);
      return next;
    });
  }, []);

  const handleRemoveProject = useCallback((projectId) => {
    setCareerState((prev) => {
      const next = {
        ...prev,
        portfolioProjects: (prev.portfolioProjects || []).filter((p) => p.id !== projectId),
      };
      saveCareerState(next);
      return next;
    });
  }, []);

  const handleSaveProfile = useCallback((fields) => {
    setCareerState((prev) => {
      const next = { ...prev, profile: { ...prev.profile, ...fields } };
      saveCareerState(next);
      return next;
    });
  }, []);

  const checkBackendHealth = useCallback(async () => {
    setHealthState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await getHealth();
      setHealthState({ loading: false, data, error: null });
    } catch (err) {
      setHealthState({
        loading: false,
        data: null,
        error: err.message || 'Unable to reach backend',
      });
    }
  }, []);

  useEffect(() => {
    checkBackendHealth();
  }, [checkBackendHealth]);

  const renderActiveModule = () => {
    if (activeModule.id === 'dashboard') {
      return (
        <DashboardOverview
          healthState={healthState}
          careerState={careerState}
          onSelectModule={handleSelectModule}
          onRefreshHealth={checkBackendHealth}
        />
      );
    }

    if (activeModule.id === 'discovery') {
      return (
        <CareerDiscovery
          profile={careerState.profile}
          discoveryResults={careerState.discoveryResults}
          selectedCareer={careerState.selectedCareer}
          onSaveDiscovery={handleSaveDiscovery}
          onSelectTargetCareer={handleSelectTargetCareer}
        />
      );
    }

    const career = careerState.selectedCareer;
    const skills = careerState.profile.skills || [];
    const goToDiscovery = () => handleSelectModule('discovery');

    if (activeModule.id === 'skill-gap') {
      return (
        <SkillGapAnalyzer
          career={career}
          skills={skills}
          onGoDiscovery={goToDiscovery}
          onGoRoadmap={() => handleSelectModule('roadmap')}
        />
      );
    }
    if (activeModule.id === 'roadmap') {
      return (
        <Roadmap
          career={career}
          skills={skills}
          progress={careerState.roadmapProgress || {}}
          onToggleTask={handleToggleTask}
          onGoDiscovery={goToDiscovery}
        />
      );
    }
    if (activeModule.id === 'projects') {
      return (
        <ProjectIdeas
          career={career}
          skills={skills}
          portfolio={careerState.portfolioProjects || []}
          onAddProject={handleAddProject}
          onGoDiscovery={goToDiscovery}
        />
      );
    }
    if (activeModule.id === 'agent') {
      return <CareerAgent career={career} skills={skills} goal={careerState.profile.goals} />;
    }
    if (activeModule.id === 'identity') {
      return (
        <ProfessionalIdentity
          profile={careerState.profile}
          portfolio={careerState.portfolioProjects || []}
          onSaveProfile={handleSaveProfile}
          onRemoveProject={handleRemoveProject}
        />
      );
    }
    if (activeModule.id === 'opportunities') {
      return (
        <OpportunityMatcher
          career={career}
          interests={careerState.profile.interests || []}
          goal={careerState.profile.goals}
        />
      );
    }

    return (
      <PlaceholderModule
        module={activeModule}
        onBackToDashboard={() => handleSelectModule('dashboard')}
      />
    );
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeModule={activeModule.id}
        onSelectModule={handleSelectModule}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="main-area">
        <TopBar
          title={activeModule.label}
          subtitle={activeModule.description}
          onOpenMenu={() => setMobileMenuOpen(true)}
          healthState={healthState}
          onRefreshHealth={checkBackendHealth}
        />

        <main className="content-container">{renderActiveModule()}</main>
      </div>
    </div>
  );
}

export default App;
