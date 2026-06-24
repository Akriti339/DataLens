import { db } from './firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  query, 
  where, 
  deleteDoc,
  orderBy
} from 'firebase/firestore';
import { Project, DatasetInfo, DatasetVersion } from '../types';

// Standard fallback to localStorage if logged out
const LOCAL_PROJECTS_KEY = 'datalens_local_projects';

export async function saveProject(userId: string | null, project: Project): Promise<void> {
  if (userId) {
    try {
      const projectDocRef = doc(db, 'users', userId, 'projects', project.id);
      // Clean undefined values for Firestore compatibility
      const serialized = JSON.parse(JSON.stringify(project));
      await setDoc(projectDocRef, serialized);
    } catch (err) {
      console.error("Error saving project to Firestore:", err);
    }
  } else {
    const localProjects = getLocalProjects();
    const updated = localProjects.filter(p => p.id !== project.id);
    updated.unshift(project);
    localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(updated));
  }
}

export async function loadProjects(userId: string | null): Promise<Project[]> {
  if (userId) {
    try {
      const projectsColRef = collection(db, 'users', userId, 'projects');
      const q = query(projectsColRef);
      const querySnapshot = await getDocs(q);
      const projects: Project[] = [];
      querySnapshot.forEach((doc) => {
        projects.push(doc.data() as Project);
      });
      return projects;
    } catch (err) {
      console.error("Error loading projects from Firestore:", err);
      return getLocalProjects();
    }
  } else {
    return getLocalProjects();
  }
}

export async function deleteProject(userId: string | null, projectId: string): Promise<void> {
  if (userId) {
    try {
      const projectDocRef = doc(db, 'users', userId, 'projects', projectId);
      await deleteDoc(projectDocRef);
    } catch (err) {
      console.error("Error deleting project from Firestore:", err);
    }
  } else {
    const localProjects = getLocalProjects();
    const updated = localProjects.filter(p => p.id !== projectId);
    localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(updated));
  }
}

function getLocalProjects(): Project[] {
  try {
    const data = localStorage.getItem(LOCAL_PROJECTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error("Error parsing local projects:", err);
    return [];
  }
}
