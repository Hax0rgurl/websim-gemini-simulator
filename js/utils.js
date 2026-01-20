import { state } from './state.js';
import { elements } from './dom.js';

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
                <svg class="file-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" fill="#e3e3e3"><path d="M240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h320l240 240v480q0 33-23.5 56.5T720-80H240Zm280-520v-200H240v640h480v-440H520ZM240-800v200-200 640-640Z"/></svg>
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