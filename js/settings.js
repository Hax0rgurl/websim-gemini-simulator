import { state } from './state.js';
import { elements } from './dom.js';
import { translateUI } from './translation.js';
import { LANGUAGES } from './data.js';
import { initChips } from './chat.js';
import { initUserMenu } from './custom-users.js';

export function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') document.body.classList.add('light-mode');
    updateThemeIcon();
    initMobileControls();
    initControls();
}

function initControls() {
    // Temperature Slider
    if (elements.tempSlider) {
        elements.tempSlider.value = state.temperature;
        elements.tempDisplay.innerText = state.temperature;
        
        elements.tempSlider.addEventListener('input', (e) => {
            state.temperature = e.target.value;
            elements.tempDisplay.innerText = state.temperature;
            localStorage.setItem('temperature', state.temperature);
        });
    }
    
    // Model Selector
    const MODELS = ["GPT-5 Mini (Free)", "Gemini 1.5 Pro", "Gemini 1.5 Flash", "GPT-4o"];
    if (elements.modelSelector) {
        elements.modelSelector.innerText = MODELS[0]; // Set default
        elements.modelSelector.addEventListener('click', () => {
             const current = elements.currentModelText.innerText;
             let idx = MODELS.indexOf(current);
             idx = (idx + 1) % MODELS.length;
             elements.currentModelText.innerText = MODELS[idx];
        });
    }
}

function initMobileControls() {
    if (elements.mobileMenuBtn) {
        elements.mobileMenuBtn.addEventListener('click', () => {
            if (elements.sidebarLeft) elements.sidebarLeft.classList.toggle('mobile-open');
            if (elements.sidebarRight) elements.sidebarRight.classList.remove('mobile-open');
        });
    }
    if (elements.mobileSettingsBtn) {
        elements.mobileSettingsBtn.addEventListener('click', () => {
             if (elements.sidebarRight) elements.sidebarRight.classList.toggle('mobile-open');
             if (elements.sidebarLeft) elements.sidebarLeft.classList.remove('mobile-open');
        });
    }
}

function updateThemeIcon() {
    if (!elements.themeToggleBtn) return;
    const sunIcon = elements.themeToggleBtn.querySelector('.sun-icon');
    const moonIcon = elements.themeToggleBtn.querySelector('.moon-icon');
    
    if (!sunIcon || !moonIcon) return;

    if (document.body.classList.contains('light-mode')) {
        sunIcon.classList.add('hidden'); 
        moonIcon.classList.remove('hidden');
    } else {
        sunIcon.classList.remove('hidden'); 
        moonIcon.classList.add('hidden');
    }
}

if (elements.themeToggleBtn) {
    elements.themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');
        localStorage.setItem('theme', document.body.classList.contains('light-mode') ? 'light' : 'dark');
        updateThemeIcon();
    });
}

// elements.settingsBtn.addEventListener('click', () => elements.settingsModal.classList.remove('hidden'));
// elements.closeSettingsBtn.addEventListener('click', () => elements.settingsModal.classList.add('hidden'));

// Language
export function initLanguageMenu() {
    renderLanguageList(LANGUAGES);
    if (elements.languageSearch) {
        elements.languageSearch.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            renderLanguageList(LANGUAGES.filter(l => l.name.toLowerCase().includes(term)));
        });
    }
}

function renderLanguageList(list) {
    elements.languageList.innerHTML = '';
    list.forEach(langObj => {
        const item = document.createElement('div');
        item.className = 'user-item';
        item.innerHTML = `<span style="font-size:24px;">${langObj.emoji}</span><span class="user-name" style="flex-grow:1;">${langObj.name}</span>${state.currentLanguage === langObj.name ? '<span style="color:var(--accent-blue);">●</span>' : ''}`;
        item.onclick = () => { localStorage.setItem('language', langObj.name); location.reload(); };
        elements.languageList.appendChild(item);
    });
}

if (elements.openLanguageBtn) {
    elements.openLanguageBtn.addEventListener('click', () => elements.languageModal.classList.remove('hidden'));
}
if (elements.closeLanguageBtn) {
    elements.closeLanguageBtn.addEventListener('click', () => elements.languageModal.classList.add('hidden'));
}

// Simulation Mode
const MODES = ["Standard", "Chaos", "Strict", "Lazy", "Genius"];
if (elements.simModeBtn) {
    elements.currentSimMode.innerText = state.simulationMode;
    elements.simModeBtn.addEventListener('click', () => {
        let idx = MODES.indexOf(state.simulationMode);
        idx = (idx + 1) % MODES.length;
        state.simulationMode = MODES[idx];
        localStorage.setItem('simulationMode', state.simulationMode);
        elements.currentSimMode.innerText = state.simulationMode;
    });
}