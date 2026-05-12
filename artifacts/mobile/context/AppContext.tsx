import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export interface Task {
  id: string;
  title: string;
  done: boolean;
  category: "college" | "royalhomes" | "aama" | "personal" | "home";
  createdAt: string;
}

export interface Student {
  id: string;
  name: string;
  phone: string;
  status: "active" | "inactive" | "pending";
  paymentStatus: "paid" | "unpaid" | "partial";
  joinedAt: string;
}

export interface Property {
  id: string;
  title: string;
  location: string;
  price: number;
  type: "villa" | "apartment" | "land" | "commercial";
  status: "available" | "sold" | "rented" | "pending";
  addedAt: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  interest: string;
  status: "new" | "contacted" | "viewing" | "closed";
  addedAt: string;
}

export interface Project {
  id: string;
  title: string;
  client: string;
  type: "logo" | "web" | "video" | "poster" | "social" | "other";
  status: "pending" | "in_progress" | "review" | "completed";
  amount: number;
  dueDate: string;
}

export interface Prayer {
  name: string;
  done: boolean;
}

export interface HabitLog {
  date: string;
  prayers: Prayer[];
  quranPages: number;
  targetPages: number;
  sleepHours: number;
  mealsLogged: number;
  englishMinutes: number;
  codingMinutes: number;
}

export interface Goal {
  id: string;
  title: string;
  progress: number;
  target: number;
  unit: string;
  category: "college" | "royalhomes" | "aama" | "personal";
}

interface AppState {
  tasks: Task[];
  students: Student[];
  properties: Property[];
  leads: Lead[];
  projects: Project[];
  habitLog: HabitLog;
  goals: Goal[];
  addTask: (task: Omit<Task, "id" | "createdAt">) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  addStudent: (s: Omit<Student, "id" | "joinedAt">) => void;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  addProperty: (p: Omit<Property, "id" | "addedAt">) => void;
  updateProperty: (id: string, updates: Partial<Property>) => void;
  deleteProperty: (id: string) => void;
  addLead: (l: Omit<Lead, "id" | "addedAt">) => void;
  updateLead: (id: string, updates: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  addProject: (p: Omit<Project, "id">) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  togglePrayer: (name: string) => void;
  updateHabit: (updates: Partial<HabitLog>) => void;
  updateGoal: (id: string, progress: number) => void;
}

const uid = () => Date.now().toString() + Math.random().toString(36).substr(2, 9);

const todayStr = () => new Date().toISOString().split("T")[0];

const defaultHabitLog = (): HabitLog => ({
  date: todayStr(),
  prayers: [
    { name: "Fajr", done: false },
    { name: "Dhuhr", done: false },
    { name: "Asr", done: false },
    { name: "Maghrib", done: false },
    { name: "Isha", done: false },
  ],
  quranPages: 0,
  targetPages: 5,
  sleepHours: 0,
  mealsLogged: 0,
  englishMinutes: 0,
  codingMinutes: 0,
});

const defaultGoals: Goal[] = [
  { id: "g1", title: "Monthly Students", progress: 24, target: 50, unit: "students", category: "college" },
  { id: "g2", title: "Properties Listed", progress: 8, target: 20, unit: "props", category: "royalhomes" },
  { id: "g3", title: "Projects Completed", progress: 5, target: 15, unit: "projects", category: "aama" },
  { id: "g4", title: "Quran Hizb", progress: 10, target: 60, unit: "hizb", category: "personal" },
];

const defaultStudents: Student[] = [
  { id: "s1", name: "Fatima Al-Hassan", phone: "+966501234567", status: "active", paymentStatus: "paid", joinedAt: "2024-01-15" },
  { id: "s2", name: "Omar Abdullah", phone: "+966509876543", status: "active", paymentStatus: "unpaid", joinedAt: "2024-02-01" },
  { id: "s3", name: "Aisha Mohammed", phone: "+966505551234", status: "pending", paymentStatus: "partial", joinedAt: "2024-03-10" },
];

const defaultProperties: Property[] = [
  { id: "p1", title: "Villa in Al-Nakheel", location: "Riyadh", price: 1200000, type: "villa", status: "available", addedAt: "2024-03-01" },
  { id: "p2", title: "Apartment in Jeddah", location: "Jeddah", price: 350000, type: "apartment", status: "pending", addedAt: "2024-03-15" },
];

const defaultLeads: Lead[] = [
  { id: "l1", name: "Ahmed Khalid", phone: "+966501111111", interest: "Villa in Riyadh", status: "contacted", addedAt: "2024-04-01" },
  { id: "l2", name: "Sara Nasser", phone: "+966502222222", interest: "Apartment", status: "viewing", addedAt: "2024-04-05" },
];

const defaultProjects: Project[] = [
  { id: "pr1", title: "Logo for Tech Startup", client: "TechCo", type: "logo", status: "in_progress", amount: 500, dueDate: "2024-05-01" },
  { id: "pr2", title: "E-commerce Website", client: "RetailShop", type: "web", status: "pending", amount: 2000, dueDate: "2024-05-15" },
  { id: "pr3", title: "Brand Video", client: "GoldBrand", type: "video", status: "completed", amount: 800, dueDate: "2024-04-20" },
];

const defaultTasks: Task[] = [
  { id: "t1", title: "Teach morning Quran session", done: false, category: "college", createdAt: new Date().toISOString() },
  { id: "t2", title: "Follow up with Al-Nakheel lead", done: false, category: "royalhomes", createdAt: new Date().toISOString() },
  { id: "t3", title: "Send logo draft to TechCo", done: true, category: "aama", createdAt: new Date().toISOString() },
  { id: "t4", title: "Read Quran - 5 pages", done: false, category: "personal", createdAt: new Date().toISOString() },
  { id: "t5", title: "Review student payments", done: false, category: "college", createdAt: new Date().toISOString() },
];

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(defaultTasks);
  const [students, setStudents] = useState<Student[]>(defaultStudents);
  const [properties, setProperties] = useState<Property[]>(defaultProperties);
  const [leads, setLeads] = useState<Lead[]>(defaultLeads);
  const [projects, setProjects] = useState<Project[]>(defaultProjects);
  const [habitLog, setHabitLog] = useState<HabitLog>(defaultHabitLog());
  const [goals, setGoals] = useState<Goal[]>(defaultGoals);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem("albayaan_state");
        if (raw) {
          const saved = JSON.parse(raw);
          if (saved.tasks) setTasks(saved.tasks);
          if (saved.students) setStudents(saved.students);
          if (saved.properties) setProperties(saved.properties);
          if (saved.leads) setLeads(saved.leads);
          if (saved.projects) setProjects(saved.projects);
          if (saved.goals) setGoals(saved.goals);
          if (saved.habitLog) {
            const log: HabitLog = saved.habitLog;
            if (log.date !== todayStr()) {
              setHabitLog(defaultHabitLog());
            } else {
              setHabitLog(log);
            }
          }
        }
      } catch (_) {}
      setLoaded(true);
    })();
  }, []);

  const persist = useCallback(async (state: object) => {
    try {
      await AsyncStorage.setItem("albayaan_state", JSON.stringify(state));
    } catch (_) {}
  }, []);

  useEffect(() => {
    if (!loaded) return;
    persist({ tasks, students, properties, leads, projects, goals, habitLog });
  }, [tasks, students, properties, leads, projects, goals, habitLog, loaded, persist]);

  const addTask = useCallback((task: Omit<Task, "id" | "createdAt">) => {
    setTasks(prev => [{ ...task, id: uid(), createdAt: new Date().toISOString() }, ...prev]);
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  const addStudent = useCallback((s: Omit<Student, "id" | "joinedAt">) => {
    setStudents(prev => [{ ...s, id: uid(), joinedAt: new Date().toISOString().split("T")[0] }, ...prev]);
  }, []);

  const updateStudent = useCallback((id: string, updates: Partial<Student>) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  }, []);

  const deleteStudent = useCallback((id: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
  }, []);

  const addProperty = useCallback((p: Omit<Property, "id" | "addedAt">) => {
    setProperties(prev => [{ ...p, id: uid(), addedAt: new Date().toISOString().split("T")[0] }, ...prev]);
  }, []);

  const updateProperty = useCallback((id: string, updates: Partial<Property>) => {
    setProperties(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);

  const deleteProperty = useCallback((id: string) => {
    setProperties(prev => prev.filter(p => p.id !== id));
  }, []);

  const addLead = useCallback((l: Omit<Lead, "id" | "addedAt">) => {
    setLeads(prev => [{ ...l, id: uid(), addedAt: new Date().toISOString().split("T")[0] }, ...prev]);
  }, []);

  const updateLead = useCallback((id: string, updates: Partial<Lead>) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
  }, []);

  const deleteLead = useCallback((id: string) => {
    setLeads(prev => prev.filter(l => l.id !== id));
  }, []);

  const addProject = useCallback((p: Omit<Project, "id">) => {
    setProjects(prev => [{ ...p, id: uid() }, ...prev]);
  }, []);

  const updateProject = useCallback((id: string, updates: Partial<Project>) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);

  const deleteProject = useCallback((id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
  }, []);

  const togglePrayer = useCallback((name: string) => {
    setHabitLog(prev => ({
      ...prev,
      prayers: prev.prayers.map(p => p.name === name ? { ...p, done: !p.done } : p),
    }));
  }, []);

  const updateHabit = useCallback((updates: Partial<HabitLog>) => {
    setHabitLog(prev => ({ ...prev, ...updates }));
  }, []);

  const updateGoal = useCallback((id: string, progress: number) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, progress } : g));
  }, []);

  if (!loaded) return null;

  return (
    <AppContext.Provider value={{
      tasks, students, properties, leads, projects, habitLog, goals,
      addTask, toggleTask, deleteTask,
      addStudent, updateStudent, deleteStudent,
      addProperty, updateProperty, deleteProperty,
      addLead, updateLead, deleteLead,
      addProject, updateProject, deleteProject,
      togglePrayer, updateHabit, updateGoal,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
}
