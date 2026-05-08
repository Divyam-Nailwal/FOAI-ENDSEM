import { create } from 'zustand';

const useStore = create((set, get) => ({
  // ==================== THEME ====================
  theme: localStorage.getItem('theme') || 'dark',

  toggleTheme: () => {
    const newTheme = get().theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', newTheme);
    document.body.className = newTheme;
    set({ theme: newTheme });
  },

  initTheme: () => {
    const theme = get().theme;
    document.body.className = theme;
  },

  // ==================== ISS ====================
  issPosition: null,
  issHistory: [],
  issSpeed: [],
  locationName: null,
  issLoading: false,
  issError: null,

  setISSPosition: (position) => {
    const state = get();
    const newHistory = [...state.issHistory, { ...position, timestamp: Date.now() }];
    if (newHistory.length > 15) newHistory.shift();

    set({
      issPosition: position,
      issHistory: newHistory,
      issError: null,
    });
  },

  addSpeedRecord: (speed) => {
    const state = get();
    const newSpeeds = [...state.issSpeed, { speed, timestamp: Date.now() }];
    if (newSpeeds.length > 30) newSpeeds.shift();
    set({ issSpeed: newSpeeds });
  },

  setLocationName: (name) => set({ locationName: name }),
  setISSLoading: (loading) => set({ issLoading: loading }),
  setISSError: (error) => set({ issError: error }),

  // ==================== ASTRONAUTS ====================
  astronauts: [],
  astronautsLoading: false,
  astronautsError: null,

  setAstronauts: (data) => set({ astronauts: data, astronautsError: null }),
  setAstronautsLoading: (loading) => set({ astronautsLoading: loading }),
  setAstronautsError: (error) => set({ astronautsError: error }),

  // ==================== NEWS ====================
  articles: [],
  newsCategory: 'technology',
  newsLoading: false,
  newsError: null,
  newsSource: null,

  setArticles: (articles, source) => set({ articles, newsSource: source || null, newsError: null }),
  setNewsCategory: (category) => set({ newsCategory: category }),
  setNewsLoading: (loading) => set({ newsLoading: loading }),
  setNewsError: (error) => set({ newsError: error }),

  // ==================== CHATBOT ====================
  chatMessages: JSON.parse(localStorage.getItem('chatMessages') || '[]'),
  chatOpen: false,
  chatLoading: false,

  addChatMessage: (message) => {
    const state = get();
    const newMessages = [...state.chatMessages, message];
    if (newMessages.length > 30) {
      newMessages.splice(0, newMessages.length - 30);
    }
    localStorage.setItem('chatMessages', JSON.stringify(newMessages));
    set({ chatMessages: newMessages });
  },

  clearChat: () => {
    localStorage.removeItem('chatMessages');
    set({ chatMessages: [] });
  },

  setChatOpen: (open) => set({ chatOpen: open }),
  setChatLoading: (loading) => set({ chatLoading: loading }),

  // ==================== SIDEBAR ====================
  sidebarOpen: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  closeSidebar: () => set({ sidebarOpen: false }),
}));

export default useStore;
