import { state } from './state.js';
import { elements } from './dom.js';
import { PREDEFINED_USERS, USER_PROMPTS } from './data.js';
import { startGame } from './chat.js';
import { translateUI } from './translation.js';

let editingUserId = null;
let tempCustomAvatar = null;

export function initUserMenu() {
    // Clear List
    elements.userListContainer.innerHTML = '';

    // Render Custom Users First
    if (state.customUsers.length > 0) {
        const customHeader = document.createElement('div');
        customHeader.style.padding = '8px 12px';
        customHeader.style.fontSize = '11px';
        customHeader.style.fontWeight = '500';
        customHeader.style.color = 'var(--text-secondary)';
        customHeader.innerText = "CUSTOM SIMULATIONS";
        elements.userListContainer.appendChild(customHeader);

        state.customUsers.forEach(user => {
            const item = document.createElement('div');
            item.className = 'sidebar-item'; // Use sidebar-item style
            const emoji = user.emoji || '👤';
            item.innerHTML = `<span style="font-size:16px;">${emoji}</span> <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${user.name}</span>`;
            
            item.onclick = () => {
                if (elements.systemInstructionDisplay) {
                    elements.systemInstructionDisplay.innerText = user.personaContext || "No custom instructions.";
                }
                const context = user.personaContext || `You are ${user.name}. ${user.description || ''}`;
                startGame(user.startMessage, user.avatarUrl ? `<img src="${user.avatarUrl}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">` : user.emoji, context);
                // Highlight active
                document.querySelectorAll('.sidebar-item').forEach(el => el.classList.remove('active'));
                item.classList.add('active');
            };
            
            // Add right click context menu to edit/delete later if needed, simple for now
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
            // Update System Instructions Panel
            if (elements.systemInstructionDisplay) {
                elements.systemInstructionDisplay.innerText = user.personaContext || user.description || "Default AI instructions.";
            }

            if (user.id === 'random') {
                const randomPrompt = USER_PROMPTS[Math.floor(Math.random() * USER_PROMPTS.length)];
                startGame(randomPrompt);
            } else {
                startGame(user.startMessage, user.emoji, user.personaContext);
            }
             // Highlight active
            document.querySelectorAll('.sidebar-item').forEach(el => el.classList.remove('active'));
            item.classList.add('active');
        };
        elements.userListContainer.appendChild(item);
    });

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

function openCreateModal() {
    elements.userModal.classList.add('hidden');
    editingUserId = null;
    elements.createUserModalTitle.innerText = "New Simulation";
    elements.createCustomUserBtn.innerText = "Start Simulation";
    resetCreateUserForm();
    elements.createUserModal.classList.remove('hidden');
}

// Setup Event Listeners for Custom Users form
if (elements.openCreateUserBtn) elements.openCreateUserBtn.addEventListener('click', openCreateModal);
if (elements.headerSimBtn) elements.headerSimBtn.addEventListener('click', openCreateModal);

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