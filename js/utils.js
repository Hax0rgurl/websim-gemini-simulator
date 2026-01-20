import { state } from './state.js';
import { elements } from './dom.js';
import { ICONS } from './icons.js';

export function injectIcons() {
    document.querySelectorAll('[data-icon]').forEach(el => {
        const iconKey = el.getAttribute('data-icon');
        // Handle special case for theme toggle dual icon
        if (iconKey === "sun|moon") {
             if (el.children.length === 0) {
                 el.innerHTML = ICONS.sun + ICONS.moon;
             }
        } else if (ICONS[iconKey]) {
            if (el.tagName === 'BUTTON' && el.innerText.trim().length > 0) {
                 // button with text, prepend icon
                 if (!el.querySelector('svg')) {
                     const span = document.createElement('span');
                     span.innerHTML = ICONS[iconKey];
                     span.style.display = 'flex';
                     el.prepend(span);
                 }
            } else {
                 el.innerHTML = ICONS[iconKey];
            }
        }
    });
}

export function scrollToBottom() {
    elements.chatScrollArea.scrollTop = elements.chatScrollArea.scrollHeight;
}

export function showTyping(show) {
    if (show) {
        if (elements.typingAvatar) {
            if (state.simulatedUserEmoji && state.simulatedUserEmoji.trim().startsWith('<')) {
                elements.typingAvatar.innerHTML = state.simulatedUserEmoji;
            } else {
                elements.typingAvatar.innerText = state.simulatedUserEmoji;
            }
        }
        elements.typingIndicator.classList.remove('hidden');
        scrollToBottom();
    } else {
        elements.typingIndicator.classList.add('hidden');
    }
}

export function appendMessage(sender, text, attachment = null, skipLog = false) {
    if (!skipLog) {
        state.currentChatLog.push({ sender, text, attachment });
    }

    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}`;

    const avatarDiv = document.createElement('div');
    avatarDiv.className = `message-avatar ${sender}-avatar`;
    
    if (sender === 'gemini') {
        avatarDiv.innerHTML = `<img src="google-gemini-icon.png" style="width: 100%; height: 100%; object-fit: contain;">`;
    } else {
        if (state.simulatedUserEmoji && state.simulatedUserEmoji.trim().startsWith('<')) {
            avatarDiv.innerHTML = state.simulatedUserEmoji;
            avatarDiv.style.backgroundColor = "transparent";
        } else {
            avatarDiv.innerText = state.simulatedUserEmoji;
            avatarDiv.style.fontSize = "20px";
            avatarDiv.style.backgroundColor = "transparent";
        }
    }

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    
    if (text && text.trim().length > 0) {
        let formatted = text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");

        if (sender === 'gemini') {
            formatted = formatted.replace(/\*([^*]+)\*/g, '<span class="action-text">$1</span>');
        }

        bubble.innerHTML = formatted;
    } else {
        bubble.style.display = 'none';
    }

    if (attachment) {
        bubble.style.display = 'block';

        if (attachment.type === 'image') {
            const img = document.createElement('img');
            img.src = attachment.url;
            img.onload = scrollToBottom;
            bubble.appendChild(img);
        } else {
            const fileDiv = document.createElement('div');
            fileDiv.className = 'file-attachment';
            fileDiv.innerHTML = `
                ${ICONS.file}
                <div class="file-info">
                    <span class="file-name">${attachment.name}</span>
                    <span class="file-type">File</span>
                </div>
            `;
            bubble.appendChild(fileDiv);
        }
    }

    contentDiv.appendChild(bubble);
    msgDiv.appendChild(avatarDiv);
    msgDiv.appendChild(contentDiv);

    elements.messageList.appendChild(msgDiv);
    scrollToBottom();
}

export function toggleSendButton() {
    elements.sendBtn.classList.remove('hidden');
    elements.micBtn.classList.remove('hidden'); 

    if (elements.userInput.value.trim().length > 0) {
        elements.sendBtn.style.opacity = '1';
        elements.sendBtn.style.cursor = 'pointer';
    } else {
        elements.sendBtn.style.opacity = '0.5';
        elements.sendBtn.style.cursor = 'default';
    }
}