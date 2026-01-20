import { state } from './state.js';
import { elements } from './dom.js';

function saveTranslationCache() {
    localStorage.setItem('translation_cache', JSON.stringify(state.translationCache));
}

export function showToast(message, duration = 3000) {
    const toast = document.createElement('div');
    toast.style.position = 'fixed';
    toast.style.bottom = '80px';
    toast.style.left = '50%';
    toast.style.transform = 'translateX(-50%)';
    toast.style.background = 'rgba(0,0,0,0.8)';
    toast.style.color = '#fff';
    toast.style.padding = '12px 24px';
    toast.style.borderRadius = '24px';
    toast.style.zIndex = '9999';
    toast.innerText = message;
    document.body.appendChild(toast);
    if (duration > 0) {
        setTimeout(() => toast.remove(), duration);
    }
    return toast;
}

export async function getTranslatedText(text) {
    if (state.currentLanguage === 'English') return text;
    if (!state.translationCache[state.currentLanguage]) state.translationCache[state.currentLanguage] = {};
    
    if (state.translationCache[state.currentLanguage][text]) {
        return state.translationCache[state.currentLanguage][text];
    }
    
    try {
        const completion = await window.websim.chat.completions.create({
            messages: [
                { role: "system", content: `Translate this text to ${state.currentLanguage}. Return ONLY the translation. Do not include any other text.` },
                { role: "user", content: text }
            ]
        });
        const translated = completion.content.trim();
        state.translationCache[state.currentLanguage][text] = translated;
        saveTranslationCache();
        return translated;
    } catch (e) {
        console.error("Translation failed", e);
        return text;
    }
}

export async function translateUI(lang, rootElement = document.body) {
    if (lang === 'English') {
        if (localStorage.getItem('language') !== 'English') {
             if (rootElement === document.body) location.reload(); 
        }
        return;
    }
    
    if (!state.translationCache[lang]) state.translationCache[lang] = {};

    const walker = document.createTreeWalker(rootElement, NodeFilter.SHOW_TEXT, null, false);
    const nodesToTranslate = [];
    let node;

    while(node = walker.nextNode()) {
        const text = node.nodeValue.trim();
        const parent = node.parentElement;
        
        if (text.length > 0 && 
            parent.tagName !== 'SCRIPT' && 
            parent.tagName !== 'STYLE' && 
            parent.tagName !== 'NOSCRIPT' &&
            text.length < 300
           ) {
            if (!/^[\d\s\p{P}]+$/u.test(text)) {
                 if (!parent.hasAttribute('data-original-text')) {
                     parent.setAttribute('data-original-text', text);
                 }
                 nodesToTranslate.push({ 
                     node: node, 
                     original: parent.getAttribute('data-original-text') 
                 });
            }
        }
    }

    const inputs = rootElement.querySelectorAll ? 
                   rootElement.querySelectorAll('input[placeholder], textarea[placeholder]') : 
                   [];
                   
    inputs.forEach(input => {
        const text = input.getAttribute('placeholder');
        if (text && !input.hasAttribute('data-original-placeholder')) {
            input.setAttribute('data-original-placeholder', text);
        }
        if (text) {
             nodesToTranslate.push({
                 node: input, 
                 type: 'placeholder',
                 original: input.getAttribute('data-original-placeholder')
             });
        }
    });

    const uncachedStrings = [];
    nodesToTranslate.forEach(item => {
        if (state.translationCache[lang][item.original]) {
            if (item.type === 'placeholder') {
                item.node.setAttribute('placeholder', state.translationCache[lang][item.original]);
            } else {
                item.node.nodeValue = state.translationCache[lang][item.original];
            }
        } else {
            uncachedStrings.push(item.original);
        }
    });

    const uniqueStrings = [...new Set(uncachedStrings)];
    
    if (uniqueStrings.length === 0) return;
    
    const showLoading = uniqueStrings.length > 5;
    let loadingToast;
    if (showLoading) loadingToast = showToast(`Translating...`, 0);

    const chunks = [];
    let currentChunk = [];
    let currentLen = 0;
    
    for (const str of uniqueStrings) {
        if (currentLen + str.length > 1000) { 
            chunks.push(currentChunk);
            currentChunk = [];
            currentLen = 0;
        }
        currentChunk.push(str);
        currentLen += str.length;
    }
    if (currentChunk.length > 0) chunks.push(currentChunk);

    for (const chunk of chunks) {
        try {
            const prompt = `Translate these UI strings to ${lang}. Return ONLY a valid JSON object {"original": "translated"}. No markdown. Strings: ${JSON.stringify(chunk)}`;
            
            const completion = await window.websim.chat.completions.create({
                messages: [
                    { role: "system", content: "You are a UI translator. Return valid JSON only." },
                    { role: "user", content: prompt }
                ]
            });
            
            let content = completion.content.trim();
            if (content.startsWith('```')) {
                content = content.replace(/```json/g, '').replace(/```/g, '');
            }
            
            const map = JSON.parse(content);

            Object.assign(state.translationCache[lang], map);
            saveTranslationCache();

            nodesToTranslate.forEach(item => {
                if (map[item.original]) {
                    if (item.type === 'placeholder') {
                        item.node.setAttribute('placeholder', map[item.original]);
                    } else {
                        item.node.nodeValue = map[item.original];
                    }
                }
            });

        } catch (e) {
            console.error("Translation chunk failed", e);
        }
    }

    if (loadingToast) loadingToast.remove();
}