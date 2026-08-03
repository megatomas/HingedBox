import { create } from 'zustand';
import type { Project, SVGAnalysis, Divider, BoxSettings } from '@/types';

interface BoxFactoryState {
  // Current project
  currentProject: Project | null;
  svgAnalysis: SVGAnalysis | null;
  
  // Box settings
  settings: BoxSettings;
  
  // Dividers
  dividers: Divider[];
  selectedDivider: string | null;
  
  // UI state
  isGenerating: boolean;
  generatedModelUrl: string | null;
  activeTab: 'settings' | 'dividers' | 'export';
  
  // History for undo/redo
  history: BoxSettings[];
  historyIndex: number;
  
  // Actions
  setCurrentProject: (project: Project | null) => void;
  setSvgAnalysis: (analysis: SVGAnalysis | null) => void;
  updateSettings: (settings: Partial<BoxSettings>) => void;
  
  // Divider actions
  addDivider: (divider: Divider) => void;
  updateDivider: (id: string, updates: Partial<Divider>) => void;
  removeDivider: (id: string) => void;
  selectDivider: (id: string | null) => void;
  clearDividers: () => void;
  
  // Generation
  setGenerating: (isGenerating: boolean) => void;
  setGeneratedModelUrl: (url: string | null) => void;
  setActiveTab: (tab: 'settings' | 'dividers' | 'export') => void;
  
  // History actions
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
  resetHistory: () => void;
}

const defaultSettings: BoxSettings = {
  width: 100,
  height: 50,
  depth: 70,
  wallThickness: 2,
  bottomThickness: 3,
  lidThickness: 3,
  clearance: 0.2,
  lidType: 'hinged',
  hingeType: 'classic',
  hingeCount: 2,
  hingeDiameter: 5,
  hingeLength: 10,
  lockType: 'snap',
  outerRadius: 2,
  innerRadius: 1,
  materialType: 'PLA',
};

export const useBoxFactoryStore = create<BoxFactoryState>((set, get) => ({
  currentProject: null,
  svgAnalysis: null,
  settings: defaultSettings,
  dividers: [],
  selectedDivider: null,
  isGenerating: false,
  generatedModelUrl: null,
  activeTab: 'settings',
  history: [],
  historyIndex: -1,
  
  setCurrentProject: (project) => set({ currentProject: project }),
  setSvgAnalysis: (analysis) => set({ svgAnalysis: analysis }),
  
  updateSettings: (newSettings) => {
    get().pushHistory();
    set((state) => ({
      settings: { ...state.settings, ...newSettings },
    }));
  },
  
  addDivider: (divider) => {
    get().pushHistory();
    set((state) => ({
      dividers: [...state.dividers, divider],
      selectedDivider: divider.id,
    }));
  },
  
  updateDivider: (id, updates) => {
    get().pushHistory();
    set((state) => ({
      dividers: state.dividers.map((d) =>
        d.id === id ? { ...d, ...updates } : d
      ),
    }));
  },
  
  removeDivider: (id) => {
    get().pushHistory();
    set((state) => ({
      dividers: state.dividers.filter((d) => d.id !== id),
      selectedDivider: state.selectedDivider === id ? null : state.selectedDivider,
    }));
  },
  
  selectDivider: (id) => set({ selectedDivider: id }),
  clearDividers: () => {
    get().pushHistory();
    set({ dividers: [], selectedDivider: null });
  },
  
  setGenerating: (isGenerating) => set({ isGenerating }),
  setGeneratedModelUrl: (url) => set({ generatedModelUrl: url }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  
  pushHistory: () => {
    const { settings, history, historyIndex } = get();
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push({ ...settings });
    set({
      history: newHistory,
      historyIndex: newHistory.length - 1,
    });
  },
  
  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex > 0) {
      set({
        settings: { ...history[historyIndex - 1] },
        historyIndex: historyIndex - 1,
      });
    }
  },
  
  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex < history.length - 1) {
      set({
        settings: { ...history[historyIndex + 1] },
        historyIndex: historyIndex + 1,
      });
    }
  },
  
  resetHistory: () => {
    const { settings } = get();
    set({
      history: [{ ...settings }],
      historyIndex: 0,
    });
  },
}));
