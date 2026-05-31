import { create } from 'zustand';

type UIState = {
  showTransformationSteps: boolean;
  showCanonicalForm: boolean;
  toggleTransformationSteps: () => void;
  toggleCanonicalForm: () => void;
  setTransformationSteps: (show: boolean) => void;
  setCanonicalForm: (show: boolean) => void;
};

export const useUIStore = create<UIState>((set) => ({
  showTransformationSteps: true,
  showCanonicalForm: true,
  toggleTransformationSteps: () => set((state) => ({ showTransformationSteps: !state.showTransformationSteps })),
  toggleCanonicalForm: () => set((state) => ({ showCanonicalForm: !state.showCanonicalForm })),
  setTransformationSteps: (show) => set({ showTransformationSteps: show }),
  setCanonicalForm: (show) => set({ showCanonicalForm: show }),
}));
