export const state = {
    conversationHistory: [],
    currentChatLog: [], // Visual history for saving
    userPersona: null,
    isGameActive: false,
    isTyping: false,
    simulatedUserEmoji: "👤",
    currentLanguage: "English",
    currentUser: null,
    simulationMode: localStorage.getItem('simulationMode') || 'Standard',
    temperature: localStorage.getItem('temperature') || 1.15,
    room: new WebsimSocket(),
    customUsers: JSON.parse(localStorage.getItem('customUsers') || '[]'),
    translationCache: JSON.parse(localStorage.getItem('translation_cache') || '{}'),
    ADMIN_USERNAME: 'mkrilin'
};

export function setState(key, value) {
    state[key] = value;
}