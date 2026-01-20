import { state } from './state.js';
import { elements } from './dom.js';
import { getTranslatedText, showToast } from './translation.js';
import { appendMessage } from './utils.js';

export function initSavedChats() {
    elements.openSavedChatsBtn.addEventListener('click', () => {
        elements.settingsModal.classList.add('hidden');
        elements.savedChatsModal.classList.remove('hidden');
        loadSavedChats();
    });

    elements.closeSavedChatsBtn.addEventListener('click', () => elements.savedChatsModal.classList.add('hidden'));

    elements.saveChatBtn.addEventListener('click', async () => {
        const title = elements.saveChatTitleInput.value.trim();
        if (!title) { alert(await getTranslatedText('Please enter a title')); return; }
        if (state.currentChatLog.length === 0) { alert(await getTranslatedText('Empty chat')); return; }

        try {
            await state.room.collection('saved_chats').create({
                title, content: JSON.stringify({ 
                    history: state.conversationHistory, 
                    visualLog: state.currentChatLog, 
                    persona: state.userPersona, 
                    emoji: state.simulatedUserEmoji 
                }),
                author_id: state.currentUser.id
            });
            elements.saveChatTitleInput.value = '';
            loadSavedChats();
            alert(await getTranslatedText('Saved!'));
        } catch(e) { console.error(e); alert('Failed'); }
    });
}

async function loadSavedChats() {
    elements.savedChatsList.innerHTML = 'Loading...';
    try {
        const chats = await state.room.collection('saved_chats').filter({ author_id: state.currentUser.id }).getList();
        elements.savedChatsList.innerHTML = '';
        chats.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
        chats.forEach(chat => {
            const div = document.createElement('div');
            div.className = 'saved-chat-item';
            div.innerHTML = `<div class="saved-chat-info"><span class="saved-chat-title">${chat.title}</span><span class="saved-chat-date">${new Date(chat.created_at).toLocaleString()}</span></div><div class="saved-chat-actions"><button class="action-btn-primary load-chat-btn">Load</button><button class="action-btn-secondary delete-chat-btn">Delete</button></div>`;
            div.querySelector('.load-chat-btn').onclick = () => restoreChat(chat);
            div.querySelector('.delete-chat-btn').onclick = async () => { if(confirm('Delete?')) { await state.room.collection('saved_chats').delete(chat.id); loadSavedChats(); }};
            elements.savedChatsList.appendChild(div);
        });
    } catch(e) { elements.savedChatsList.innerHTML = 'Error'; }
}

async function restoreChat(chat) {
    const data = JSON.parse(chat.content);
    state.conversationHistory = data.history || [];
    state.currentChatLog = data.visualLog || [];
    state.userPersona = data.persona;
    state.simulatedUserEmoji = data.emoji || "👤";
    state.isGameActive = true;
    
    elements.welcomeScreen.classList.add('hidden');
    elements.messageList.innerHTML = '';
    state.currentChatLog.forEach(msg => appendMessage(msg.sender, msg.text, msg.attachment, true));
    elements.savedChatsModal.classList.add('hidden');
    showToast(await getTranslatedText('Loaded!'));
}