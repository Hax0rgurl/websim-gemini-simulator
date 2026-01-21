import { state } from './state.js';
import { elements } from './dom.js';
import { USER_EMOJIS, USER_PROMPTS } from './data.js';
import { appendMessage, toggleSendButton } from './utils.js';
import { getBaseInstructions } from './persona.js';
import { generateUserMessage } from './simulated-user.js';

export function initChips() {
    elements.startChipsContainer.innerHTML = '';
    const shuffled = [...USER_PROMPTS].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 6);
    
    selected.forEach(promptText => {
        const btn = document.createElement('button');
        btn.className = 'chip';
        btn.innerText = promptText;
        btn.onclick = () => startGame(promptText);
        elements.startChipsContainer.appendChild(btn);
    });
}

export async function startGame(firstMessageText, fixedEmoji = null, customPersonaContext = null) {
    state.conversationHistory = [];
    state.currentChatLog = [];
    state.userPersona = null;
    state.simulatedUserEmoji = fixedEmoji || USER_EMOJIS[Math.floor(Math.random() * USER_EMOJIS.length)];

    const currentYear = new Date().getFullYear();

    if (state.currentLanguage !== "English") {
        try {
            const completion = await window.websim.chat.completions.create({
                messages: [
                    { role: "system", content: `Translate this text to ${state.currentLanguage}. Return ONLY the translation. Do not include any other text.` },
                    { role: "user", content: firstMessageText }
                ]
            });
            firstMessageText = completion.content.trim();
        } catch (e) {
            console.error("Failed to translate start message", e);
        }
    }

    state.isGameActive = true;
    elements.welcomeScreen.classList.add('hidden');
    elements.messageList.innerHTML = ''; 

    // tombstone: removed massive baseInstructions string construction. Refactored to persona.js
    const baseInstructions = getBaseInstructions(currentYear, customPersonaContext);

    state.userPersona = {
        role: "system",
        content: baseInstructions
    };

    state.conversationHistory.push(state.userPersona);

    state.conversationHistory.push({
        role: "assistant", 
        content: firstMessageText
    });
    
    appendMessage('user', firstMessageText);
}

// tombstone: removed generateUserMessage() function. Refactored to simulated-user.js

export async function handlePlayerResponse(text, attachment = null) {
    if ((!text || !text.trim()) && !attachment) return;
    if (text.trim() === "Hi there! How can I help you today?") { alert("⚠️ Be creative!"); return; }

    if (!state.isGameActive) {
        state.isGameActive = true;
        elements.welcomeScreen.classList.add('hidden');
        const currentYear = new Date().getFullYear();
        state.simulatedUserEmoji = USER_EMOJIS[Math.floor(Math.random() * USER_EMOJIS.length)];
        state.userPersona = {
            role: "system",
            content: `You are roleplaying as a user chatting with an AI assistant (Gemini). CURRENT YEAR: ${currentYear}. ... (Shortened generic persona)`
        };
        state.conversationHistory.push(state.userPersona);
    }

    appendMessage('gemini', text, attachment);

    let messageEntry;
    if (attachment && attachment.type === 'image') {
        messageEntry = {
            role: "user",
            content: [
                { type: "text", text: text || " " },
                { type: "image_url", image_url: { url: attachment.url } }
            ]
        };
    } else if (attachment && attachment.type === 'file') {
        messageEntry = { role: "user", content: `[Gemini sent a file named "${attachment.name}". The user is not an AI, cannot open this file, and does not understand what it is. Do not explain the file.] ${text}` };
    } else {
        messageEntry = { role: "user", content: text };
    }

    state.conversationHistory.push(messageEntry);
    elements.userInput.value = '';
    toggleSendButton();
    await generateUserMessage();
}