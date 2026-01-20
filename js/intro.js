import { elements } from './dom.js';

export async function playIntro() {
    const wait = (ms) => new Promise(r => setTimeout(r, ms));

    await wait(500);
    elements.introText1.classList.add('visible-intro');

    await wait(1500);
    elements.introText2.classList.add('visible-intro');

    await wait(800);
    
    try {
        const audio = new Audio('explode.mp3');
        audio.volume = 0.5;
        audio.currentTime = 0;
        audio.play().catch(() => {});
    } catch(e) {}

    elements.introExplosion.classList.add('visible-intro'); 
    await wait(200); 
    elements.introExplosion.style.display = 'none';
    elements.introExplosion.classList.remove('visible-intro'); 
    elements.introLogo.classList.add('visible-intro');

    await wait(2500);
    elements.introOverlay.style.opacity = '0';
    await wait(1000);
    elements.introOverlay.classList.add('hidden'); 
}