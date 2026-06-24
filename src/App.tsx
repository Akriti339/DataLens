import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import TopNav from './components/TopNav';
import DashboardView from './components/DashboardView';
import UploadView from './components/UploadView';
import QualityView from './components/QualityView';
import CleaningView from './components/CleaningView';
import TrainingView from './components/TrainingView';
import ResultsView from './components/ResultsView';
import HistoryView from './components/HistoryView';
import DocumentationModal from './components/DocumentationModal';
import AuthModal from './components/AuthModal';

import { DatasetInfo, CleaningConfig, ModelConfig, Project, ModelMetric, DatasetVersion } from './types';
import { INITIAL_PROJECTS, CLASSIFICATION_METRICS, REGRESSION_METRICS, CNN_METRICS } from './data';
import { auth } from './lib/firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { saveProject, loadProjects, deleteProject as deleteProjectFromDb } from './lib/persistence';

export default function App() {
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [activeProject, setActiveProject] = useState<Project>(INITIAL_PROJECTS[0]);
  const [user, setUser] = useState<any>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    const handleAuthChange = async () => {
      const u = auth.currentUser;
      if (u) {
        setUser(u);
        const loaded = await loadProjects(u.uid);
        if (loaded.length === 0) {
          // Seed Firestore with demo projects so user has immediate high-fidelity sandbox!
          for (const proj of INITIAL_PROJECTS) {
            await saveProject(u.uid, proj);
          }
          setProjects(INITIAL_PROJECTS);
          setActiveProject(INITIAL_PROJECTS[0]);
        } else {
          setProjects(loaded);
          setActiveProject(loaded[0]);
        }
      } else {
        const localUserStr = localStorage.getItem('datalens_logged_in_user');
        if (localUserStr) {
          const localUser = JSON.parse(localUserStr);
          setUser(localUser);
          const loaded = await loadProjects(localUser.uid);
          if (loaded.length === 0) {
            setProjects(INITIAL_PROJECTS);
            setActiveProject(INITIAL_PROJECTS[0]);
          } else {
            setProjects(loaded);
            setActiveProject(loaded[0]);
          }
        } else {
          setUser(null);
          const loaded = await loadProjects(null);
          if (loaded.length === 0) {
            setProjects(INITIAL_PROJECTS);
            setActiveProject(INITIAL_PROJECTS[0]);
          } else {
            setProjects(loaded);
            setActiveProject(loaded[0]);
          }
        }
      }
    };

    const unsubscribe = onAuthStateChanged(auth, handleAuthChange);
    window.addEventListener('datalens-auth-change', handleAuthChange);

    // Initial check
    handleAuthChange();

    return () => {
      unsubscribe();
      window.removeEventListener('datalens-auth-change', handleAuthChange);
    };
  }, []);

  const handleSignOut = async () => {
    try {
      localStorage.removeItem('datalens_logged_in_user');
      await signOut(auth);
      window.dispatchEvent(new Event('datalens-auth-change'));
    } catch (err) {
      console.error("Error signing out:", err);
    }
  };

  const handleSaveVersion = async (
    versionName: string, 
    steps: string[], 
    rows: number, 
    missingCount: number, 
    outlierCount: number, 
    duplicateCount: number, 
    config: CleaningConfig
  ) => {
    if (!activeProject) return;
    
    const newVersion: DatasetVersion = {
      id: `ver_${Date.now()}`,
      name: versionName,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' ' + new Date().toLocaleDateString([], { month: 'short', day: 'numeric' }),
      rows,
      columns: activeProject.dataset.columns,
      missingCount,
      outlierCount,
      duplicateCount,
      qualityScore: activeProject.qualityScore || 85,
      cleaningSteps: steps,
      cleaningConfig: { ...config },
      dataPreview: activeProject.dataset?.dataPreview || []
    };

    const updatedDataset: DatasetInfo = {
      ...activeProject.dataset,
      versions: [...(activeProject.dataset.versions || []), newVersion]
    };

    const updatedProject: Project = {
      ...activeProject,
      dataset: updatedDataset,
      cleaningConfig: { ...config }
    };

    const updatedProjects = projects.map(p => p.id === activeProject.id ? updatedProject : p);
    setProjects(updatedProjects);
    setActiveProject(updatedProject);

    await saveProject(user ? user.uid : null, updatedProject);
  };

  const handleRevertToVersion = async (version: DatasetVersion) => {
    if (!activeProject) return;

    const revertedDataset: DatasetInfo = {
      ...activeProject.dataset,
      rows: version.rows,
      missingCount: version.missingCount,
      outlierCount: version.outlierCount,
      duplicateCount: version.duplicateCount,
    };

    const updatedProject: Project = {
      ...activeProject,
      dataset: revertedDataset,
      cleaningConfig: version.cleaningConfig ? { ...version.cleaningConfig } : { ...cleaningConfig }
    };

    const updatedProjects = projects.map(p => p.id === activeProject.id ? updatedProject : p);
    setProjects(updatedProjects);
    setActiveProject(updatedProject);
    if (version.cleaningConfig) {
      setCleaningConfig({ ...version.cleaningConfig });
    }

    await saveProject(user ? user.uid : null, updatedProject);
  };
  
  const [cleaningConfig, setCleaningConfig] = useState<CleaningConfig>({
    numericImputation: 'median',
    categoricalImputation: 'mode',
    removeDuplicates: true,
    outlierStrategy: 'iqr',
    oneHotEncoding: true,
    standardScaling: true,
    smoteEnabled: true
  });

  const [modelConfig, setModelConfig] = useState<ModelConfig>({
    targetColumn: 'Churn',
    taskType: 'classification',
    trainTestSplit: 80,
    selectedModels: ['xgb', 'rf', 'lr']
  });

  const [unlockedPages, setUnlockedPages] = useState<{ [key: string]: boolean }>({
    dashboard: true,
    upload: true,
    quality: true,
    cleaning: true,
    training: true,
    results: true,
    history: true
  });

  const [showDocModal, setShowDocModal] = useState(false);

  // Sync state when active project changes
  useEffect(() => {
    if (activeProject) {
      if (activeProject.cleaningConfig) {
        setCleaningConfig(activeProject.cleaningConfig);
      }
      if (activeProject.modelConfig) {
        setModelConfig(activeProject.modelConfig);
      }
      // Unlock all pages if evaluating or cleaning, etc.
      if (activeProject.status === 'Evaluated') {
        setUnlockedPages({
          dashboard: true,
          upload: true,
          quality: true,
          cleaning: true,
          training: true,
          results: true,
          history: true
        });
      } else if (activeProject.status === 'Analyzed') {
        setUnlockedPages({
          dashboard: true,
          upload: true,
          quality: true,
          cleaning: true,
          training: false,
          results: false,
          history: true
        });
      }
    }
  }, [activeProject]);

  const handleDatasetUploaded = (dataset: DatasetInfo) => {
    // Determine target/type based on dataset features
    const taskType = dataset.id.includes('churn') ? 'classification' : 'regression';
    const targetColumn = taskType === 'classification' ? 'Churn' : 'Price';
    const selectedModels = taskType === 'classification' ? ['xgb', 'rf'] : ['rfr'];

    const newProject: Project = {
      id: 'project_' + Date.now(),
      name: dataset.name.replace('.csv', '') + '_Sandbox',
      datasetName: dataset.name,
      lastModified: 'Just now',
      qualityScore: dataset.id.includes('churn') ? 82.4 : 88.5,
      status: 'Uploaded',
      dataset: dataset,
      cleaningConfig: {
        numericImputation: 'mean',
        categoricalImputation: 'mode',
        removeDuplicates: false,
        outlierStrategy: 'keep',
        oneHotEncoding: false,
        standardScaling: false,
        smoteEnabled: false
      },
      modelConfig: {
        targetColumn,
        taskType,
        trainTestSplit: 80,
        selectedModels
      }
    };

    setProjects([newProject, ...projects]);
    setActiveProject(newProject);
    setUnlockedPages({
      dashboard: true,
      upload: true,
      quality: true,
      cleaning: true,
      training: false,
      results: false,
      history: true
    });
  };

  const handleUpdateCleaningConfig = (newConfig: CleaningConfig) => {
    setCleaningConfig(newConfig);
    if (activeProject) {
      const updatedProj: Project = {
        ...activeProject,
        cleaningConfig: newConfig,
        status: activeProject.status === 'Uploaded' ? 'Analyzed' : activeProject.status
      };
      setActiveProject(updatedProj);
      setProjects(projects.map(p => p.id === activeProject.id ? updatedProj : p));
    }
  };

  const handleUpdateDataset = (updatedDataset: DatasetInfo) => {
    if (activeProject) {
      const updatedProj: Project = {
        ...activeProject,
        dataset: updatedDataset,
        qualityScore: Math.min(100, Math.round((activeProject.qualityScore || 80) + 4))
      };
      setActiveProject(updatedProj);
      setProjects(projects.map(p => p.id === activeProject.id ? updatedProj : p));
    }
  };

  const handleUpdateModelConfig = (newConfig: ModelConfig) => {
    setModelConfig(newConfig);
    if (activeProject) {
      const updatedProj: Project = {
        ...activeProject,
        modelConfig: newConfig
      };
      setActiveProject(updatedProj);
      setProjects(projects.map(p => p.id === activeProject.id ? updatedProj : p));
    }
  };

  const handleRunTraining = () => {
    // Generate evaluation metrics based on task type
    const finalMetrics: ModelMetric[] = modelConfig.taskType === 'image_classification'
      ? CNN_METRICS.filter(m => modelConfig.selectedModels.includes(m.id))
      : modelConfig.taskType === 'classification' 
        ? CLASSIFICATION_METRICS.filter(m => modelConfig.selectedModels.includes(m.id))
        : REGRESSION_METRICS.filter(m => modelConfig.selectedModels.includes(m.id));

    if (activeProject) {
      const updatedProj: Project = {
        ...activeProject,
        status: 'Evaluated',
        metrics: finalMetrics,
        qualityScore: Math.min(100, (activeProject.qualityScore || 80) + 12) // improve quality score slightly!
      };
      setActiveProject(updatedProj);
      setProjects(projects.map(p => p.id === activeProject.id ? updatedProj : p));
      
      // Unlock all pages including results
      setUnlockedPages({
        dashboard: true,
        upload: true,
        quality: true,
        cleaning: true,
        training: true,
        results: true,
        history: true
      });
      setCurrentPage('results');
    }
  };

  const handleLoadProject = (proj: Project) => {
    setActiveProject(proj);
    setCurrentPage('dashboard');
  };

  const handleDeleteProject = (id: string) => {
    setProjects(projects.filter(p => p.id !== id));
    if (activeProject?.id === id) {
      setActiveProject(null as any);
    }
  };

  const handleNewProject = () => {
    setCurrentPage('upload');
  };

  return (
    <div className="min-h-screen flex bg-brand-bg font-sans overflow-x-hidden relative">
      {/* Background visual graphics */}
      <div className="absolute top-[10%] left-[25%] w-[450px] h-[450px] bg-cyan-500/5 rounded-full blur-[140px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[20%] right-[5%] w-[380px] h-[380px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none z-0"></div>

      {/* Left Sidebar */}
      <Sidebar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        currentProjectName={activeProject?.name || 'No Project Loaded'} 
        user={user}
        onAuthClick={() => setShowAuthModal(true)}
        onSignOut={handleSignOut}
      />

      {/* Main panel */}
      <main className="flex-1 min-w-0 md:pl-[280px] px-4 md:px-8 py-6 flex flex-col z-10">
        
        {/* Top Navigation / Progress Tracker */}
        <TopNav 
          currentProjectName={activeProject?.name || 'No Project Active'} 
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          onNewProject={handleNewProject}
          unlockedPages={unlockedPages}
        />

        {/* Dynamic Inner views */}
        <div className="flex-1 mt-4">
          {currentPage === 'dashboard' && (
            <DashboardView 
              projects={projects} 
              onLoadProject={handleLoadProject} 
              onNavigate={setCurrentPage}
              onShowDocumentation={() => setShowDocModal(true)}
            />
          )}

          {currentPage === 'upload' && (
            <UploadView 
              onDatasetUploaded={handleDatasetUploaded}
              activeDataset={activeProject?.dataset || null}
              onNavigateToQuality={() => setCurrentPage('quality')}
            />
          )}

          {currentPage === 'quality' && (
            <QualityView 
              activeDataset={activeProject?.dataset || null}
              onNavigateToCleaning={() => setCurrentPage('cleaning')}
            />
          )}

          {currentPage === 'cleaning' && (
            <CleaningView 
              activeDataset={activeProject?.dataset || null}
              cleaningConfig={cleaningConfig}
              onUpdateConfig={handleUpdateCleaningConfig}
              onNavigateToTraining={() => setCurrentPage('training')}
              onSaveVersion={handleSaveVersion}
              onRevertToVersion={handleRevertToVersion}
              onUpdateDataset={handleUpdateDataset}
            />
          )}

          {currentPage === 'training' && (
            <TrainingView 
              activeDataset={activeProject?.dataset || null}
              modelConfig={modelConfig}
              onUpdateConfig={handleUpdateModelConfig}
              onRunTraining={handleRunTraining}
            />
          )}

          {currentPage === 'results' && (
            <ResultsView 
              activeDataset={activeProject?.dataset || null}
              metrics={activeProject?.metrics || []}
            />
          )}

          {currentPage === 'history' && (
            <HistoryView 
              projects={projects}
              onLoadProject={handleLoadProject}
              onDeleteProject={handleDeleteProject}
            />
          )}
        </div>
      </main>

      {/* Documentations overlay */}
      {showDocModal && (
        <DocumentationModal onClose={() => setShowDocModal(false)} />
      )}

      {/* User authentication overlay */}
      {showAuthModal && (
        <AuthModal onClose={() => setShowAuthModal(false)} />
      )}
    </div>
  );
}
