import { state, setState } from './js/state.js';
import { elements } from './js/dom.js';
import { initTheme, initLanguageMenu } from './js/settings.js';
import { initSavedChats } from './js/saved-chats.js';
import { initUserMenu } from './js/custom-users.js';
import { setupCommunity } from './js/community.js';
import { playIntro } from './js/intro.js';
import { initChips, handlePlayerResponse } from './js/chat.js';
import { toggleSendButton } from './js/utils.js';
import { translateUI } from './js/translation.js';

// Global access for debugging or legacy handlers
window.handlePlayerResponse = handlePlayerResponse; 

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Initialize State & User
    try {
        const user = await window.websim.getCurrentUser();
        setState('currentUser', user);
    } catch (e) {
        console.error("Error getting user", e);
    }

    // 2. Load Saved Settings (Language)
    const savedLang = localStorage.getItem('language');
    if (savedLang && savedLang !== "English") {
        setState('currentLanguage', savedLang);
        if (elements.currentLanguageName) elements.currentLanguageName.innerText = savedLang;
        // Apply translation
        translateUI(savedLang);
    }

    // 3. Initialize Modules
    initTheme();
    initLanguageMenu();
    initSavedChats();
    initUserMenu();
    setupCommunity();
    initChips();
    
    // 4. UI Initialization
    toggleSendButton();
    playIntro();

    // 5. Event Listeners for Input Area
    if (elements.userInput) {
        elements.userInput.addEventListener('input', toggleSendButton);

        elements.userInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (elements.userInput.value.trim().length > 0) {
                    handlePlayerResponse(elements.userInput.value.trim());
                }
            }
        });
    }

    if (elements.sendBtn) {
        elements.sendBtn.addEventListener('click', () => {
            if (elements.userInput.value.trim().length > 0) {
                handlePlayerResponse(elements.userInput.value.trim());
            }
        });
    }
    
    // File Upload
    if (elements.uploadBtn && elements.fileInput) {
        elements.uploadBtn.addEventListener('click', () => elements.fileInput.click());
        elements.fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = async (event) => {
                const dataUrl = event.target.result;
                const isImage = file.type.startsWith('image/');
                const text = elements.userInput.value.trim();
                
                handlePlayerResponse(text, {
                    type: isImage ? 'image' : 'file',
                    url: dataUrl,
                    name: file.name
                });
                
                elements.fileInput.value = '';
            };
            reader.readAsDataURL(file);
        });
    }

    // Microphone / Speech to Text
    if (elements.micBtn) {
        elements.micBtn.addEventListener('click', () => {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRecognition) {
                alert("Speech recognition is not supported in this browser.");
                return;
            }

            const recognition = new SpeechRecognition();
            recognition.lang = 'en-US';
            recognition.interimResults = false;
            recognition.maxAlternatives = 1;

            elements.micBtn.style.color = "#a8c7fa"; // Visual feedback

            recognition.start();

            recognition.onresult = (event) => {
                const speechResult = event.results[0][0].transcript;
                elements.userInput.value = speechResult;
                toggleSendButton();
                elements.micBtn.style.color = ""; 
                elements.userInput.focus();
            };

            recognition.onspeechend = () => {
                recognition.stop();
                elements.micBtn.style.color = "";
            };

            recognition.onerror = (event) => {
                console.error('Speech recognition error: ' + event.error);
                elements.micBtn.style.color = "";
            };
        });
    }
    
    // Re-apply translation to chips after they are generated
    if (savedLang && savedLang !== "English") {
        setTimeout(() => translateUI(savedLang, elements.startChipsContainer), 100);
    }
});