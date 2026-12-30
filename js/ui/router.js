function render(skipTransition = false) {
    const root = document.getElementById('app-root');
    if (!root) return;
    const isScreenChange = lastRenderedScreen !== currentScreen;

    if (
        currentScreen === 'combat' &&
        !isScreenChange &&
        document.getElementById('combat-view')
    ) {
        updateCombatDOM(false);
        return;
    }

    const anim = !skipTransition && isScreenChange ? 'animate-fade-in' : '';

    if (!accountState.loggedIn && currentScreen !== 'auth') {
        currentScreen = 'auth';
    }

    if (currentScreen === 'auth') {
        MusicEngine.setTheme('menu');
        root.innerHTML = renderAuthScreen(anim);
    } else if (currentScreen === 'menu') {
        MusicEngine.setTheme('menu');
        root.innerHTML = renderMenu(anim);
    } else if (currentScreen === 'select_char') {
        MusicEngine.setTheme('menu');
        root.innerHTML = renderCharSelect(anim);
    } else if (currentScreen === 'shop') {
        MusicEngine.setTheme('menu');
        root.innerHTML = renderShop(anim);
    } else if (currentScreen === 'card_shop') {
        MusicEngine.setTheme('menu');
        root.innerHTML = renderCardShop(anim);
    } else if (currentScreen === 'combat') {
        root.innerHTML = renderCombatShell(anim);
        updateCombatDOM(false);
    } else if (currentScreen === 'chest') {
        root.innerHTML = renderChestScreen(anim);
    } else if (currentScreen === 'merchant') {
        root.innerHTML = renderMerchant(anim);
    } else if (currentScreen === 'defeat') {
        root.innerHTML = renderDefeat(anim);
    } else if (currentScreen === 'victory') {
        root.innerHTML = renderVictory(anim);
    }

    if (isScreenChange) window.scrollTo({ top: 0, behavior: 'smooth' });
    lastRenderedScreen = currentScreen;
    syncAudioControlsUI();
}

function renderAudioBtn() {
    return `
        <button
            onclick="toggleAudioMenu(event)"
            title="Áudio"
            class="audio-icon-btn px-2.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-sm"
        >
            ${SoundFX.muted ? '🔇' : '🔊'}
        </button>
    `;
}
