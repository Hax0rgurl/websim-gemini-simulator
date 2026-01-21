import { state } from './state.js';
import { elements } from './dom.js';
import { PREDEFINED_USERS, USER_PROMPTS } from './data.js';
import { startGame } from './chat.js';
import { translateUI } from './translation.js';

let editingUserId = null;
let tempCustomAvatar = null;

export function initUserMenu() {
    // Ensure header button works reliably
    if (elements.menuBtn) {
        elements.menuBtn.onclick = () => elements.userModal.classList.remove('hidden');
    }

    elements.userListContainer.innerHTML = '';
    const standardHeader = document.createElement('div');
    standardHeader.className = 'section-header';
    standardHeader.innerText = "Standard Users";
    elements.userListContainer.appendChild(standardHeader);

    PREDEFINED_USERS.forEach(user => {
        const item = document.createElement('div');
        item.className = 'user-item';
        item.innerHTML = `<div class="user-emoji">${user.emoji}</div><div class="user-details"><span class="user-name">${user.name}</span><span class="user-desc">${user.description}</span></div>`;
        item.onclick = () => {
            elements.userModal.classList.add('hidden');
            if (user.id === 'random') {
                const randomPrompt = USER_PROMPTS[Math.floor(Math.random() * USER_PROMPTS.length)];
                startGame(randomPrompt);
            } else {
                startGame(user.startMessage, user.emoji, user.personaContext);
            }
        };
        elements.userListContainer.appendChild(item);
    });

    if (state.customUsers.length > 0) {
        const customHeader = document.createElement('div');
        customHeader.className = 'section-header';
        customHeader.innerText = "Custom Users";
        elements.userListContainer.appendChild(customHeader);

        state.customUsers.forEach(user => {
            const item = document.createElement('div');
            item.className = 'user-item';
            let avatarHtml = user.avatarUrl ? `<img src="${user.avatarUrl}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">` : `<div class="user-emoji">${user.emoji || '👤'}</div>`;
            item.innerHTML = `${avatarHtml}<div class="user-details"><span class="user-name">${user.name}</span><span class="user-desc">${user.description || ''}</span></div><div class="custom-user-actions"><button class="user-action-btn share-user-btn">Share</button><button class="user-action-btn edit-user-btn">Edit</button><button class="user-action-btn delete-user-btn">Delete</button></div>`;
            
            item.onclick = (e) => {
                if (e.target.closest('.user-action-btn')) return;
                elements.userModal.classList.add('hidden');
                const context = user.personaContext || `You are ${user.name}. ${user.description || ''}`;
                startGame(user.startMessage, user.avatarUrl ? `<img src="${user.avatarUrl}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">` : user.emoji, context);
            };
            
            item.querySelector('.delete-user-btn').onclick = (e) => {
                e.stopPropagation();
                if(confirm('Delete?')) {
                    state.customUsers = state.customUsers.filter(u => u.id !== user.id);
                    localStorage.setItem('customUsers', JSON.stringify(state.customUsers));
                    initUserMenu();
                }
            };
            item.querySelector('.edit-user-btn').onclick = (e) => { e.stopPropagation(); openEditUserModal(user); };
            elements.userListContainer.appendChild(item);
        });
    }

    if (state.currentLanguage !== "English") setTimeout(() => translateUI(state.currentLanguage, elements.userListContainer), 100);
}

export function openEditUserModal(user) {
    elements.userModal.classList.add('hidden');
    editingUserId = user.id;
    elements.createUserModalTitle.innerText = "Edit Custom User";
    elements.createCustomUserBtn.innerText = "Update";
    elements.customNameInput.value = user.name || "";
    elements.customDescInput.value = user.description || "";
    elements.customPersonaInput.value = user.personaContext || "";
    elements.customStartMsgInput.value = user.startMessage || "";
    
    if (user.avatarUrl) {
        tempCustomAvatar = user.avatarUrl;
        elements.customAvatarImg.src = user.avatarUrl;
        elements.customAvatarPreview.classList.remove('hidden');
        elements.customEmojiInput.value = "";
    } else {
        tempCustomAvatar = null;
        elements.customAvatarPreview.classList.add('hidden');
        elements.customEmojiInput.value = user.emoji || "";
    }
    elements.createUserModal.classList.remove('hidden');
}

// Setup Event Listeners logic moved to initUserMenu for reliability

// Setup Event Listeners for Custom Users form
elements.openCreateUserBtn.addEventListener('click', () => {
    elements.userModal.classList.add('hidden');
    editingUserId = null;
    elements.createUserModalTitle.innerText = "Create Custom User";
    elements.createCustomUserBtn.innerText = "Create";
    resetCreateUserForm();
    elements.createUserModal.classList.remove('hidden');
});

elements.closeCreateUserBtn.addEventListener('click', () => elements.createUserModal.classList.add('hidden'));

elements.createCustomUserBtn.addEventListener('click', () => {
    if (editingUserId) {
        const index = state.customUsers.findIndex(u => u.id === editingUserId);
        if (index !== -1) {
            state.customUsers[index] = { ...state.customUsers[index], name: elements.customNameInput.value, description: elements.customDescInput.value, personaContext: elements.customPersonaInput.value, startMessage: elements.customStartMsgInput.value, emoji: elements.customEmojiInput.value, avatarUrl: tempCustomAvatar };
            localStorage.setItem('customUsers', JSON.stringify(state.customUsers));
        }
    } else {
        state.customUsers.push({ id: 'custom_' + Date.now(), name: elements.customNameInput.value, description: elements.customDescInput.value, personaContext: elements.customPersonaInput.value, startMessage: elements.customStartMsgInput.value, emoji: elements.customEmojiInput.value, avatarUrl: tempCustomAvatar });
        localStorage.setItem('customUsers', JSON.stringify(state.customUsers));
    }
    initUserMenu();
    elements.createUserModal.classList.add('hidden');
});

function resetCreateUserForm() {
    elements.customEmojiInput.value = ''; elements.customNameInput.value = ''; elements.customDescInput.value = ''; elements.customPersonaInput.value = ''; elements.customStartMsgInput.value = '';
    tempCustomAvatar = null;
    elements.customAvatarPreview.classList.add('hidden');
}

elements.customAvatarUploadBtn.addEventListener('click', () => elements.customAvatarFile.click());
elements.customAvatarFile.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file) {
        try {
            const url = await window.websim.upload(file);
            tempCustomAvatar = url;
            elements.customAvatarImg.src = url;
            elements.customAvatarPreview.classList.remove('hidden');
        } catch(e) {}
    }
});