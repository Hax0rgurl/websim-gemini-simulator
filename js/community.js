import { state } from './state.js';
import { elements } from './dom.js';
import { translateUI } from './translation.js';

let isUploadSectionOpen = true;
let currentUploadType = null;
let currentUploadFile = null;
let feedLoadGen = 0;

export function setupCommunity() {
    elements.communityBtn.addEventListener('click', async () => {
        elements.communityPage.classList.remove('hidden');
        elements.communityLoading.classList.remove('hidden');
        elements.communityFeed.innerHTML = ''; 
        setTimeout(() => {
            elements.communityLoading.classList.add('hidden');
            loadFeed(); 
        }, 1000);
    });

    elements.backFromCommunityBtn.addEventListener('click', () => {
        elements.communityPage.classList.add('hidden');
        resetUploadForm();
    });

    elements.toggleUploadSectionBtn.addEventListener('click', () => {
        isUploadSectionOpen = !isUploadSectionOpen;
        if (isUploadSectionOpen) {
            elements.uploadFormWrapper.classList.remove('hidden');
            elements.toggleUploadSectionBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24"><path d="M480-528 296-344l-56-56 240-240 240 240-56 56-184-184Z"/></svg>';
        } else {
            elements.uploadFormWrapper.classList.add('hidden');
            elements.toggleUploadSectionBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24"><path d="M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z"/></svg>';
        }
    });

    elements.commUploadImgBtn.addEventListener('click', () => {
        currentUploadType = 'image';
        elements.commFileInput.accept = 'image/*';
        elements.commFileInput.click();
    });

    elements.commUploadVidBtn.addEventListener('click', () => {
        currentUploadType = 'video';
        elements.commFileInput.accept = 'video/*';
        elements.commFileInput.click();
    });

    elements.commFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        currentUploadFile = file;
        elements.uploadPreviewArea.classList.remove('hidden');
        elements.uploadPreviewArea.innerHTML = '';
        elements.uploadFields.classList.remove('hidden');
        const url = URL.createObjectURL(file);
        if (currentUploadType === 'image') {
            const img = document.createElement('img');
            img.src = url;
            elements.uploadPreviewArea.appendChild(img);
        } else {
            const vid = document.createElement('video');
            vid.src = url;
            vid.controls = true;
            elements.uploadPreviewArea.appendChild(vid);
        }
    });

    elements.submitPostBtn.addEventListener('click', async () => {
        if (!currentUploadFile) return;
        if (!elements.postTitleInput.value.trim()) { alert('Name required'); return; }
        elements.submitPostBtn.innerText = 'uploading...';
        elements.submitPostBtn.disabled = true;
        try {
            const blobUrl = await window.websim.upload(currentUploadFile);
            await new Promise(r => setTimeout(r, 5000));
            await state.room.collection('posts').create({
                type: currentUploadType,
                url: blobUrl,
                title: elements.postTitleInput.value.trim(),
                description: elements.postDescInput.value.trim(),
                author_id: state.currentUser.id,
                author_username: state.currentUser.username,
                author_avatar: state.currentUser.avatar_url,
                likes_count: 0
            });
            resetUploadForm();
            elements.submitPostBtn.innerText = 'UPLOAD TO COMMUNITY FEED';
            elements.submitPostBtn.disabled = false;
        } catch (e) {
            console.error(e);
            alert('Failed');
            elements.submitPostBtn.innerText = 'UPLOAD TO COMMUNITY FEED';
            elements.submitPostBtn.disabled = false;
        }
    });

    elements.communitySearch.addEventListener('input', (e) => loadFeed(e.target.value.trim()));
    state.room.collection('posts').subscribe(() => {
        if (!elements.communityPage.classList.contains('hidden')) loadFeed(elements.communitySearch.value.trim());
    });
}

function resetUploadForm() {
    currentUploadFile = null;
    currentUploadType = null;
    elements.commFileInput.value = '';
    elements.uploadPreviewArea.innerHTML = '';
    elements.uploadPreviewArea.classList.add('hidden');
    elements.uploadFields.classList.add('hidden');
    elements.postTitleInput.value = '';
    elements.postDescInput.value = '';
}

export async function loadFeed(filterText = '') {
    const currentGen = ++feedLoadGen;
    if (elements.communityPage.classList.contains('hidden')) return;

    let posts = await state.room.collection('posts').getList();
    if (currentGen !== feedLoadGen) return;

    const modLogs = await state.room.collection('moderation_logs').getList();
    if (currentGen !== feedLoadGen) return;

    const deletedIds = new Set(modLogs.filter(l => l.action === 'delete').map(l => l.target_id));
    posts = posts.filter(p => !deletedIds.has(p.id));

    if (filterText) {
        const lowerFilter = filterText.toLowerCase();
        posts = posts.filter(p => p.title.toLowerCase().includes(lowerFilter) || (p.description && p.description.toLowerCase().includes(lowerFilter)) || p.author_username.toLowerCase().includes(lowerFilter));
    }

    if (currentGen !== feedLoadGen) return;
    elements.communityFeed.innerHTML = '';
    
    for (const post of posts) {
        if (currentGen !== feedLoadGen) return;
        const card = await createPostCard(post);
        if (currentGen !== feedLoadGen) return;
        elements.communityFeed.appendChild(card);
    }
}

async function createPostCard(post) {
    const card = document.createElement('div');
    card.className = 'post-card';
    const isAdmin = state.currentUser && state.currentUser.username === state.ADMIN_USERNAME;
    const canDelete = (post.author_id === state.currentUser.id) || isAdmin;
    const deleteBtnHtml = canDelete ? `<button class="delete-btn" title="Delete Post">Delete</button>` : '';

    let mediaHtml = '';
    if (post.type === 'image') mediaHtml = `<div class="post-media"><img src="${post.url}" loading="lazy"></div>`;
    else if (post.type === 'video') mediaHtml = `<div class="post-media"><video src="${post.url}" controls></video></div>`;
    else if (post.type === 'shared_user') {
        let userData = {};
        try { userData = JSON.parse(post.content); } catch(e) {}
        const avatarDisplay = userData.avatarUrl ? `<img src="${userData.avatarUrl}" class="shared-user-avatar">` : `<div class="shared-user-avatar">${userData.emoji || '👤'}</div>`;
        mediaHtml = `<div class="post-content"><div class="shared-user-card">${avatarDisplay}<div class="shared-user-info"><span class="shared-user-name">${userData.name || 'Unknown User'}</span><span class="shared-user-desc">${userData.description || 'No description'}</span></div><button class="add-custom-user-btn">Add to Custom Users</button></div></div>`;
    }

    card.innerHTML = `<div class="post-header"><img src="${post.author_avatar || 'https://via.placeholder.com/40'}" class="post-avatar"><div class="post-info"><span class="post-username">${post.author_username}</span><span class="post-time">${new Date(post.created_at).toLocaleString()}</span></div>${deleteBtnHtml}</div>${mediaHtml}${post.type !== 'shared_user' ? `<div class="post-content"><div class="post-title">${post.title}</div>${post.description ? `<div class="post-desc">${post.description}</div>` : ''}</div>` : ''}<div class="post-content"><div class="post-actions"><button class="action-item like-btn"><svg xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 -960 960 960" width="20"><path d="M720-120H280v-520l280-280 50 50q7 7 11.5 19t4.5 23v14l-44 174h258q32 0 56 24t24 56v80q0 7-2 15t-4 15L794-168q-9 20-30 34t-44 14Zm-360-80h360l120-280v-80H480l54-220-174 174v406Zm0-406v406-406Zm-80-34v80H160v360h120v80H80v-520h200Z"/></svg><span class="like-count">0</span></button><button class="action-item dislike-btn"><svg xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 -960 960 960" width="20"><path d="M240-840h440v520L400-40l-50-50q-7-7-11.5-19t-4.5-23v-14l44-174H120q-32 0-56-24t-24-56v-80q0-7 2-15t4-15l120-282q9-20 30-34t44-14Zm360 80H240L120-480v80h360l-54 220 174-174v-406Zm0 406v-406 406Zm80 34v-80h120v-360H680v-80h200v520H680Z"/></svg><span class="dislike-count">0</span></button></div><div class="comments-section"><div class="comment-list"></div><div class="comment-input-area"><input type="text" class="comment-input" placeholder="Add a comment..."><button class="icon-btn send-comment-btn"><svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24"><path d="M120-160v-640l760 320-760 320Zm80-120 474-200-474-200v140l240 60-240 60v140Zm0 0v-400 400Z"/></svg></button></div></div></div>`;

    if (currentUploadType === 'shared_user') {
        card.querySelector('.add-custom-user-btn').onclick = () => {
             const userData = JSON.parse(post.content);
             userData.id = 'custom_' + Date.now();
             state.customUsers.push(userData);
             localStorage.setItem('customUsers', JSON.stringify(state.customUsers));
             alert('Added!');
        };
    }

    if (state.currentLanguage !== 'English') translateUI(state.currentLanguage, card);
    return card;
}