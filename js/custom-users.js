import { state } from './state.js';
import { elements } from './dom.js';
import { PREDEFINED_USERS, USER_PROMPTS } from './data.js';
import { startGame } from './chat.js';
import { translateUI } from './translation.js';

let editingUserId = null;
let tempCustomAvatar = null;

export async function initUserMenu() {
    elements.userListContainer.innerHTML = '<div style="padding:12px; font-size:12px; color:var(--text-secondary);">Loading...</div>';

    try {
        if (state.currentUser) {
            state.customUsers = await state.room.collection('custom_users')
                .filter({ author_id: state.currentUser.id })
                .getList();
        }
    } catch (e) { console.error(e); }

    elements.userListContainer.innerHTML = '';

    // Render Custom Users
    if (state.customUsers && state.customUsers.length > 0) {
        const customHeader = document.createElement('div');
        customHeader.style.padding = '8px 12px';
        customHeader.style.fontSize = '11px';
        customHeader.style.fontWeight = '500';
        customHeader.style.color = 'var(--text-secondary)';
        customHeader.innerText = "CUSTOM SIMULATIONS";
        elements.userListContainer.appendChild(customHeader);

        state.customUsers.forEach(user => {
            const item = document.createElement('div');
            item.className = 'sidebar-item';
            
            const emoji = user.emoji || '👤';
            const avatarHtml = user.avatar_url ? `<img src="${user.avatar_url}" style="width:20px;height:20px;border-radius:50%;object-fit:cover;">` : `<span style="font-size:16px;">${emoji}</span>`;
            
            const contentDiv = document.createElement('div');
            contentDiv.style.display = 'flex';
            contentDiv.style.alignItems = 'center';
            contentDiv.style.gap = '12px';
            contentDiv.style.flexGrow = '1';
            contentDiv.style.overflow = 'hidden';
            contentDiv.innerHTML = `${avatarHtml} <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${user.name}</span>`;
            
            const editBtn = document.createElement('button');
            editBtn.innerHTML = '⚙️';
            editBtn.className = 'icon-btn';
            editBtn.style.fontSize = '12px';
            editBtn.style.opacity = '0.5';
            editBtn.style.marginLeft = 'auto';
            editBtn.onclick = (e) => { e.stopPropagation(); openEditUserModal(user); };

            item.appendChild(contentDiv);
            item.appendChild(editBtn);
            
            item.onclick = (e) => {
                if(e.target === editBtn) return;
                if (elements.systemInstructionDisplay) elements.systemInstructionDisplay.innerText = user.persona_context || "No custom instructions.";
                const context = user.persona_context || `You are ${user.name}. ${user.description || ''}`;
                const avatar = user.avatar_url ? `<img src="${user.avatar_url}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">` : user.emoji;
                startGame(user.start_message || "", avatar, context);
                document.querySelectorAll('.sidebar-item').forEach(el => el.classList.remove('active'));
                item.classList.add('active');
            };
            elements.userListContainer.appendChild(item);
        });
    }

    // Render Standard Users
    const standardHeader = document.createElement('div');
    standardHeader.style.padding = '8px 12px';
    standardHeader.style.marginTop = '12px';
    standardHeader.style.fontSize = '11px';
    standardHeader.style.fontWeight = '500';
    standardHeader.style.color = 'var(--text-secondary)';
    standardHeader.innerText = "PRESET SIMULATIONS";
    elements.userListContainer.appendChild(standardHeader);

    PREDEFINED_USERS.forEach(user => {
        const item = document.createElement('div');
        item.className = 'sidebar-item';
        item.innerHTML = `<span style="font-size:16px;">${user.emoji}</span> <span>${user.name}</span>`;
        item.onclick = () => {
            if (elements.systemInstructionDisplay) elements.systemInstructionDisplay.innerText = user.personaContext || user.description || "Default AI instructions.";
            if (user.id === 'random') startGame(USER_PROMPTS[Math.floor(Math.random() * USER_PROMPTS.length)]);
            else startGame(user.startMessage, user.emoji, user.personaContext);
            document.querySelectorAll('.sidebar-item').forEach(el => el.classList.remove('active'));
            item.classList.add('active');
        };
        elements.userListContainer.appendChild(item);
    });

    if (state.currentLanguage !== "English") setTimeout(() => translateUI(state.currentLanguage, elements.userListContainer), 100);
}

export function openEditUserModal(user) {
    if (elements.userModal) elements.userModal.classList.add('hidden');
    editingUserId = user.id;
    elements.createUserModalTitle.innerText = "Edit Custom User";
    elements.createCustomUserBtn.innerText = "Update";
    
    elements.customNameInput.value = user.name || "";
    elements.customDescInput.value = user.description || "";
    elements.customPersonaInput.value = user.persona_context || "";
    elements.customStartMsgInput.value = user.start_message || "";
    
    if (user.avatar_url) {
        tempCustomAvatar = user.avatar_url;
        elements.customAvatarImg.src = user.avatar_url;
        elements.customAvatarPreview.classList.remove('hidden');
        elements.customEmojiInput.value = "";
    } else {
        tempCustomAvatar = null;
        elements.customAvatarPreview.classList.add('hidden');
        elements.customEmojiInput.value = user.emoji || "";
    }
    elements.createCustomUserBtn.classList.remove('hidden');
    elements.createUserModal.classList.remove('hidden');
    addDeleteButtonToModal();
}

function openCreateModal() {
    if (elements.userModal) elements.userModal.classList.add('hidden');
    editingUserId = null;
    elements.createUserModalTitle.innerText = "New Simulation";
    elements.createCustomUserBtn.innerText = "Start Simulation";
    resetCreateUserForm();
    elements.createCustomUserBtn.classList.remove('hidden');
    elements.createUserModal.classList.remove('hidden');
    addDeleteButtonToModal();
}

function addDeleteButtonToModal() {
    let delBtn = document.getElementById('delete-custom-user-btn');
    if (!delBtn) {
        delBtn = document.createElement('button');
        delBtn.id = 'delete-custom-user-btn';
        delBtn.className = 'action-btn-secondary';
        delBtn.style.marginTop = '8px';
        delBtn.style.color = '#ff6b6b';
        delBtn.style.borderColor = '#ff6b6b';
        delBtn.innerText = 'Delete Simulation';
        elements.createCustomUserBtn.parentElement.insertBefore(delBtn, elements.createCustomUserBtn);
        
        delBtn.addEventListener('click', async () => {
            if (editingUserId && confirm('Delete this simulation?')) {
                try {
                    await state.room.collection('custom_users').delete(editingUserId);
                    elements.createUserModal.classList.add('hidden');
                    initUserMenu();
                } catch(e) { alert('Error deleting: ' + e.message); }
            }
        });
    }
    if (editingUserId) delBtn.classList.remove('hidden');
    else delBtn.classList.add('hidden');
}

if (elements.openCreateUserBtn) elements.openCreateUserBtn.addEventListener('click', openCreateModal);
if (elements.headerSimBtn) elements.headerSimBtn.addEventListener('click', openCreateModal);

elements.closeCreateUserBtn.addEventListener('click', () => elements.createUserModal.classList.add('hidden'));

elements.createCustomUserBtn.addEventListener('click', async () => {
    const btn = elements.createCustomUserBtn;
    const oldText = btn.innerText;
    btn.innerText = "Saving...";
    btn.disabled = true;

    try {
        const userData = {
            name: elements.customNameInput.value,
            description: elements.customDescInput.value,
            persona_context: elements.customPersonaInput.value,
            start_message: elements.customStartMsgInput.value,
            emoji: elements.customEmojiInput.value,
            avatar_url: tempCustomAvatar,
            author_id: state.currentUser.id
        };

        if (editingUserId) await state.room.collection('custom_users').update(editingUserId, userData);
        else await state.room.collection('custom_users').create(userData);
        
        await initUserMenu();
        elements.createUserModal.classList.add('hidden');
        
        if (!editingUserId) {
            const context = userData.persona_context || `You are ${userData.name}.`;
            const avatar = userData.avatar_url ? `<img src="${userData.avatar_url}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">` : userData.emoji;
            startGame(userData.start_message, avatar, context);
        }
    } catch (e) {
        console.error("Error saving user", e);
        alert("Failed to save simulation.");
    } finally {
        btn.innerText = oldText;
        btn.disabled = false;
    }
});

function resetCreateUserForm() {
    elements.customEmojiInput.value = ''; elements.customNameInput.value = ''; elements.customDescInput.value = ''; elements.customPersonaInput.value = ''; elements.customStartMsgInput.value = '';
    tempCustomAvatar = null;
    elements.customAvatarPreview.classList.add('hidden');
}

// Auto Generate Persona Logic
if (elements.autoGenerateUserBtn) {
    elements.autoGenerateUserBtn.addEventListener('click', async () => {
        const btn = elements.autoGenerateUserBtn;
        const originalContent = btn.innerHTML;
        btn.innerHTML = `<span>⏳</span> Generating Persona...`;
        btn.disabled = true;

        try {
            const completion = await window.websim.chat.completions.create({
                messages: [
                    { role: "system", content: "You are a creative writer. Generate a unique, interesting, and realistic user persona for an AI simulation. Include a personality quirks, specific backstory, and a visual description. Return valid JSON only." },
                    { role: "user", content: "Generate a JSON object with these fields: name (string), description (short string), personaContext (long string, detailed system instructions for the persona, include 'You are...' and specific mannerisms), startMessage (string, an engaging first message to the AI), emoji (string, single char), avatarPrompt (string, detailed visual description of the person for a photorealistic portrait)." }
                ],
                json: true
            });
            
            const data = JSON.parse(completion.content);
            
            elements.customNameInput.value = data.name || "";
            elements.customDescInput.value = data.description || "";
            elements.customPersonaInput.value = data.personaContext || "";
            elements.customStartMsgInput.value = data.startMessage || "";
            elements.customEmojiInput.value = data.emoji || "👤";
            
            // Trigger Avatar Generation
            if (data.avatarPrompt) {
                await generateAvatar(data.avatarPrompt);
            }

        } catch (e) {
            console.error("Persona Gen Error:", e);
            alert("Failed to generate persona. Please try again.");
        } finally {
            btn.innerHTML = originalContent;
            btn.disabled = false;
        }
    });
}

// AI Avatar Generation Logic
async function generateAvatar(promptOverride = null) {
    const context = elements.customDescInput.value || elements.customNameInput.value || "A person";
    const prompt = promptOverride || `Photorealistic portrait of ${context}, highly detailed, 8k, professional photography, studio lighting, looking at camera`;
    
    const btn = elements.generateAiAvatarBtn;
    const originalText = btn.innerText;
    btn.innerText = "Generating...";
    btn.disabled = true;
    
    try {
        const result = await window.websim.imageGen({
            prompt: prompt + ", photorealistic, 4k, headshot",
            aspect_ratio: "1:1"
        });
        
        tempCustomAvatar = result.url;
        elements.customAvatarImg.src = result.url;
        elements.customAvatarPreview.classList.remove('hidden');
        elements.customEmojiInput.value = ""; // Clear emoji preference
    } catch (e) {
        console.error("Image Gen Error:", e);
        // Silent fail or alert?
    } finally {
        btn.innerText = originalText;
        btn.disabled = false;
    }
}

if (elements.generateAiAvatarBtn) {
    elements.generateAiAvatarBtn.addEventListener('click', () => generateAvatar());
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