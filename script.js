import { elements } from './js/dom.js';
import { state } from './js/state.js';
import { playIntro } from './js/intro.js';
import { initTheme, initLanguageMenu } from './js/settings.js';
import { initChips, handlePlayerResponse } from './js/chat.js';
import { initUserMenu } from './js/custom-users.js';
import { initSavedChats } from './js/saved-chats.js';
import { setupCommunity } from './js/community.js';
import { toggleSendButton, injectIcons } from './js/utils.js';

// Initialize Current User
try {
    state.currentUser = await window.websim.getCurrentUser();
} catch (e) {
    console.warn("Could not get current user", e);
}

// Initialize UI
injectIcons(); // Inject SVGs
const statusBtn = document.querySelector('.connection-status');
if (statusBtn) {
    statusBtn.style.cursor = 'pointer';
    statusBtn.addEventListener('click', () => elements.settingsModal.classList.remove('hidden'));
}
initTheme();
toggleSendButton();
initChips();
initUserMenu(); 

if (elements.openSimBtn) {
    elements.openSimBtn.addEventListener('click', () => {
        elements.userModal.classList.remove('hidden');
    });
}
initLanguageMenu();
initSavedChats();
setupCommunity();

// Chat Event Listeners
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
    elements.uploadBtn.addEventListener('click', () => {
        elements.fileInput.click();
    });

    elements.fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
            const dataUrl = event.target.result;
            const isImage = file.type.startsWith('image/');
            const text = elements.userInput.value ? elements.userInput.value.trim() : "";
            
            handlePlayerResponse(text, {
                type: isImage ? 'image' : 'file',
                url: dataUrl,
                name: file.name
            });
            
            elements.fileInput.value = '';
        };

        if (file) {
            reader.readAsDataURL(file);
        }
    });
}

// Mic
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

        elements.micBtn.style.color = "#a8c7fa"; 

        recognition.start();

        recognition.onresult = (event) => {
            const speechResult = event.results[0][0].transcript;
            if (elements.userInput) {
                elements.userInput.value = speechResult;
                toggleSendButton();
                elements.userInput.focus();
            }
            elements.micBtn.style.color = ""; 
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

// Play Intro
playIntro();