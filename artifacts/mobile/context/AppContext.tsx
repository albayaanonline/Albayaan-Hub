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
  nickname: string;
  phone: string;
  whatsapp: string;
  day: string;
  time: string;
  date: string;
  subject: string;
  teacher: string;
  status: "active" | "pending" | "stopped";
  device: string;
  paymentType: "monthly" | "daily";
  paymentStatus: "paid" | "unpaid";
  monthly: string;
  daily: string;
  classStarted: string;
  notes: string;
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

export interface Reminder {
  id: string;
  title: string;
  time: string;
  repeatType: "none" | "daily" | "weekly" | "monthly";
  priority: "high" | "medium" | "low";
  category: string;
  enabled: boolean;
  completed: boolean;
  snoozedUntil?: string;
  createdAt: string;
}

export interface SmartGoal {
  id: string;
  title: string;
  period: "daily" | "weekly" | "monthly";
  progress: number;
  target: number;
  unit: string;
  category: "college" | "royalhomes" | "aama" | "personal" | "general";
  priority: "high" | "medium" | "low";
  notes: string;
  deadline: string;
  completed: boolean;
}

export interface PlanItem {
  id: string;
  title: string;
  note: string;
  section: "today" | "tomorrow" | "week" | "month";
  done: boolean;
  deadline: string;
  priority: "high" | "medium" | "low";
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  present: boolean;
  note?: string;
}

export interface AttendanceStats {
  total: number;
  present: number;
  percent: number;
  records: AttendanceRecord[];
}

interface AppState {
  tasks: Task[];
  students: Student[];
  properties: Property[];
  leads: Lead[];
  projects: Project[];
  habitLog: HabitLog;
  goals: Goal[];
  attendance: AttendanceRecord[];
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
  markAttendance: (records: Array<{ studentId: string; present: boolean; note?: string }>, date: string) => void;
  getStudentAttendance: (studentId: string) => AttendanceStats;
  getSessionDates: () => string[];
  reminders: Reminder[];
  smartGoals: SmartGoal[];
  planItems: PlanItem[];
  addReminder: (r: Omit<Reminder, "id" | "createdAt">) => void;
  updateReminder: (id: string, updates: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;
  snoozeReminder: (id: string, minutes: number) => void;
  completeReminder: (id: string) => void;
  addSmartGoal: (g: Omit<SmartGoal, "id">) => void;
  updateSmartGoal: (id: string, updates: Partial<SmartGoal>) => void;
  deleteSmartGoal: (id: string) => void;
  addPlanItem: (p: Omit<PlanItem, "id" | "createdAt">) => void;
  updatePlanItem: (id: string, updates: Partial<PlanItem>) => void;
  deletePlanItem: (id: string) => void;
  togglePlanItem: (id: string) => void;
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
  { id: "g1", title: "Monthly Students / Ardayda Bishiiba", progress: 24, target: 50, unit: "students", category: "college" },
  { id: "g2", title: "Properties Listed / Hantida", progress: 8, target: 20, unit: "props", category: "royalhomes" },
  { id: "g3", title: "Projects Completed / Mashaariic", progress: 5, target: 15, unit: "projects", category: "aama" },
  { id: "g4", title: "Quran Hizb / Quraanka", progress: 10, target: 60, unit: "hizb", category: "personal" },
];

const defaultReminders: Reminder[] = [
  { id: "r1", title: "Fajr Prayer", time: "05:00", repeatType: "daily", priority: "high", category: "Prayer", enabled: true, completed: false, createdAt: new Date().toISOString() },
  { id: "r2", title: "Morning Students Class", time: "09:00", repeatType: "daily", priority: "high", category: "College", enabled: true, completed: false, createdAt: new Date().toISOString() },
  { id: "r3", title: "Upload Social Media Posts", time: "12:00", repeatType: "daily", priority: "medium", category: "AAMA", enabled: true, completed: false, createdAt: new Date().toISOString() },
  { id: "r4", title: "Client Follow-up Calls", time: "15:00", repeatType: "weekly", priority: "medium", category: "Real Estate", enabled: true, completed: false, createdAt: new Date().toISOString() },
  { id: "r5", title: "Coding Study Session", time: "20:00", repeatType: "daily", priority: "low", category: "Personal", enabled: true, completed: false, createdAt: new Date().toISOString() },
  { id: "r6", title: "English Lesson Practice", time: "21:00", repeatType: "daily", priority: "low", category: "Personal", enabled: true, completed: false, createdAt: new Date().toISOString() },
];

const defaultSmartGoals: SmartGoal[] = [
  { id: "sg1", title: "Enroll 5 new students", period: "monthly", progress: 2, target: 5, unit: "students", category: "college", priority: "high", notes: "", deadline: "", completed: false },
  { id: "sg2", title: "Post 7 reels this week", period: "weekly", progress: 3, target: 7, unit: "reels", category: "aama", priority: "medium", notes: "", deadline: "", completed: false },
  { id: "sg3", title: "Read Quran 5 pages today", period: "daily", progress: 2, target: 5, unit: "pages", category: "personal", priority: "high", notes: "", deadline: "", completed: false },
  { id: "sg4", title: "Follow up 10 leads this month", period: "monthly", progress: 4, target: 10, unit: "leads", category: "royalhomes", priority: "medium", notes: "", deadline: "", completed: false },
  { id: "sg5", title: "Exercise 30 min today", period: "daily", progress: 0, target: 30, unit: "min", category: "personal", priority: "low", notes: "", deadline: "", completed: false },
];

const defaultPlanItems: PlanItem[] = [
  { id: "pi1", title: "Review student payment list", note: "", section: "today", done: false, deadline: "", priority: "high", createdAt: new Date().toISOString() },
  { id: "pi2", title: "Send invoice to client", note: "", section: "today", done: false, deadline: "", priority: "medium", createdAt: new Date().toISOString() },
  { id: "pi3", title: "Prepare Quran lesson plan", note: "Include tajweed exercises", section: "tomorrow", done: false, deadline: "", priority: "high", createdAt: new Date().toISOString() },
  { id: "pi4", title: "Call 5 property leads", note: "", section: "week", done: false, deadline: "", priority: "medium", createdAt: new Date().toISOString() },
  { id: "pi5", title: "Launch new marketing campaign", note: "Design + schedule posts", section: "month", done: false, deadline: "", priority: "high", createdAt: new Date().toISOString() },
];

const blankStudent = (overrides: Partial<Student> = {}): Omit<Student, "id" | "joinedAt"> => ({
  name: "",
  nickname: "",
  phone: "",
  whatsapp: "",
  day: "Mon",
  time: "",
  date: todayStr(),
  subject: "English",
  teacher: "",
  status: "active",
  device: "Android",
  paymentType: "monthly",
  paymentStatus: "unpaid",
  monthly: "",
  daily: "",
  classStarted: todayStr(),
  notes: "",
  ...overrides,
});

const defaultStudents: Student[] = [
  {
    id: "s1",
    name: "Fatima Al-Hassan",
    nickname: "Fatima",
    phone: "+252615001234",
    whatsapp: "+252615001234",
    day: "Mon",
    time: "09:00 AM",
    date: "2024-01-15",
    subject: "Qur'an",
    teacher: "Ustaz Ahmed",
    status: "active",
    device: "Android",
    paymentType: "monthly",
    paymentStatus: "paid",
    monthly: "50",
    daily: "",
    classStarted: "2024-01-15",
    notes: "Very dedicated student",
    joinedAt: "2024-01-15",
  },
  {
    id: "s2",
    name: "Omar Abdullah",
    nickname: "Omar",
    phone: "+252619876543",
    whatsapp: "+252619876543",
    day: "Tue",
    time: "10:00 AM",
    date: "2024-02-01",
    subject: "English",
    teacher: "Ms. Hodan",
    status: "active",
    device: "iPhone",
    paymentType: "monthly",
    paymentStatus: "unpaid",
    monthly: "50",
    daily: "",
    classStarted: "2024-02-01",
    notes: "",
    joinedAt: "2024-02-01",
  },
  {
    id: "s3",
    name: "Aisha Mohammed",
    nickname: "Aisha",
    phone: "+252615551234",
    whatsapp: "+252615551234",
    day: "Wed",
    time: "11:00 AM",
    date: "2024-03-10",
    subject: "Arabic",
    teacher: "Ustaz Ahmed",
    status: "pending",
    device: "Laptop",
    paymentType: "daily",
    paymentStatus: "paid",
    monthly: "",
    daily: "3",
    classStarted: "2024-03-10",
    notes: "Needs extra help",
    joinedAt: "2024-03-10",
  },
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
  { id: "t1", title: "Teach morning Qur'an session / Fasalka Quraanka", done: false, category: "college", createdAt: new Date().toISOString() },
  { id: "t2", title: "Follow up with Al-Nakheel lead / Xiriir Macaamiil", done: false, category: "royalhomes", createdAt: new Date().toISOString() },
  { id: "t3", title: "Send logo draft to TechCo / Dir Astaan", done: true, category: "aama", createdAt: new Date().toISOString() },
  { id: "t4", title: "Read Quran - 5 pages / Akri Quraan 5 Bog", done: false, category: "personal", createdAt: new Date().toISOString() },
  { id: "t5", title: "Review student payments / Dib u Eeg Lacagaha", done: false, category: "college", createdAt: new Date().toISOString() },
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
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>(defaultReminders);
  const [smartGoals, setSmartGoals] = useState<SmartGoal[]>(defaultSmartGoals);
  const [planItems, setPlanItems] = useState<PlanItem[]>(defaultPlanItems);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem("albayaan_state_v2");
        if (raw) {
          const saved = JSON.parse(raw);
          if (saved.tasks) setTasks(saved.tasks);
          if (saved.students) setStudents(saved.students);
          if (saved.properties) setProperties(saved.properties);
          if (saved.leads) setLeads(saved.leads);
          if (saved.projects) setProjects(saved.projects);
          if (saved.goals) setGoals(saved.goals);
          if (saved.attendance) setAttendance(saved.attendance);
          if (saved.reminders) setReminders(saved.reminders);
          if (saved.smartGoals) setSmartGoals(saved.smartGoals);
          if (saved.planItems) setPlanItems(saved.planItems);
          if (saved.habitLog) {
            const log: HabitLog = saved.habitLog;
            setHabitLog(log.date !== todayStr() ? defaultHabitLog() : log);
          }
        }
      } catch (_) {}
      setLoaded(true);
    })();
  }, []);

  const persist = useCallback(async (state: object) => {
    try {
      await AsyncStorage.setItem("albayaan_state_v2", JSON.stringify(state));
    } catch (_) {}
  }, []);

  useEffect(() => {
    if (!loaded) return;
    persist({ tasks, students, properties, leads, projects, goals, habitLog, attendance, reminders, smartGoals, planItems });
  }, [tasks, students, properties, leads, projects, goals, habitLog, attendance, reminders, smartGoals, planItems, loaded, persist]);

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
    setProperties(prev => [{ ...p, id: uid(), addedAt: todayStr() }, ...prev]);
  }, []);
  const updateProperty = useCallback((id: string, updates: Partial<Property>) => {
    setProperties(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);
  const deleteProperty = useCallback((id: string) => {
    setProperties(prev => prev.filter(p => p.id !== id));
  }, []);

  const addLead = useCallback((l: Omit<Lead, "id" | "addedAt">) => {
    setLeads(prev => [{ ...l, id: uid(), addedAt: todayStr() }, ...prev]);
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

  const addReminder = useCallback((r: Omit<Reminder, "id" | "createdAt">) => {
    setReminders(prev => [{ ...r, id: uid(), createdAt: new Date().toISOString() }, ...prev]);
  }, []);
  const updateReminder = useCallback((id: string, updates: Partial<Reminder>) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
  }, []);
  const deleteReminder = useCallback((id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  }, []);
  const snoozeReminder = useCallback((id: string, minutes: number) => {
    const until = new Date(Date.now() + minutes * 60 * 1000).toISOString();
    setReminders(prev => prev.map(r => r.id === id ? { ...r, snoozedUntil: until } : r));
  }, []);
  const completeReminder = useCallback((id: string) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, completed: true } : r));
  }, []);

  const addSmartGoal = useCallback((g: Omit<SmartGoal, "id">) => {
    setSmartGoals(prev => [{ ...g, id: uid() }, ...prev]);
  }, []);
  const updateSmartGoal = useCallback((id: string, updates: Partial<SmartGoal>) => {
    setSmartGoals(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g));
  }, []);
  const deleteSmartGoal = useCallback((id: string) => {
    setSmartGoals(prev => prev.filter(g => g.id !== id));
  }, []);

  const addPlanItem = useCallback((p: Omit<PlanItem, "id" | "createdAt">) => {
    setPlanItems(prev => [{ ...p, id: uid(), createdAt: new Date().toISOString() }, ...prev]);
  }, []);
  const updatePlanItem = useCallback((id: string, updates: Partial<PlanItem>) => {
    setPlanItems(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);
  const deletePlanItem = useCallback((id: string) => {
    setPlanItems(prev => prev.filter(p => p.id !== id));
  }, []);
  const togglePlanItem = useCallback((id: string) => {
    setPlanItems(prev => prev.map(p => p.id === id ? { ...p, done: !p.done } : p));
  }, []);

  const markAttendance = useCallback((
    records: Array<{ studentId: string; present: boolean; note?: string }>,
    date: string
  ) => {
    setAttendance(prev => {
      // Remove existing records for this date
      const without = prev.filter(r => r.date !== date);
      const newRecords: AttendanceRecord[] = records.map(r => ({
        id: `att_${date}_${r.studentId}`,
        studentId: r.studentId,
        date,
        present: r.present,
        note: r.note ?? "",
      }));
      return [...without, ...newRecords];
    });
  }, []);

  const getStudentAttendance = useCallback((studentId: string) => {
    const recs = attendance.filter(r => r.studentId === studentId);
    const total = recs.length;
    const present = recs.filter(r => r.present).length;
    const percent = total > 0 ? Math.round((present / total) * 100) : 0;
    return { total, present, percent, records: recs };
  }, [attendance]);

  const getSessionDates = useCallback((): string[] => {
    const dates = new Set(attendance.map(r => r.date));
    return Array.from(dates).sort().reverse();
  }, [attendance]);

  if (!loaded) return null;

  return (
    <AppContext.Provider value={{
      tasks, students, properties, leads, projects, habitLog, goals, attendance,
      reminders, smartGoals, planItems,
      addTask, toggleTask, deleteTask,
      addStudent, updateStudent, deleteStudent,
      addProperty, updateProperty, deleteProperty,
      addLead, updateLead, deleteLead,
      addProject, updateProject, deleteProject,
      togglePrayer, updateHabit, updateGoal,
      markAttendance, getStudentAttendance, getSessionDates,
      addReminder, updateReminder, deleteReminder, snoozeReminder, completeReminder,
      addSmartGoal, updateSmartGoal, deleteSmartGoal,
      addPlanItem, updatePlanItem, deletePlanItem, togglePlanItem,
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

export { blankStudent };
