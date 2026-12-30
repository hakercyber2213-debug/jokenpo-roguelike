['pointerdown', 'keydown'].forEach(evt => {
    window.addEventListener(evt, () => MusicEngine.unlockAndStart(), { passive: true });
});

document.addEventListener('click', e => {
    const pop = document.getElementById('audio-popover');
    if (
        pop &&
        !pop.classList.contains('hidden') &&
        !pop.contains(e.target) &&
        !e.target.closest('.audio-icon-btn')
    )
        closeAudioMenu();
});

window.addEventListener('keydown', e => {
    if (currentScreen !== 'combat' || !runState || runState.isAnimating) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const modalIds = [
        'custom-modal',
        'deck-modal',
        'relics-modal',
        'discard-card-modal',
        'discard-relic-modal',
        'blacksmith-modal',
        'talk-modal',
        'piece-choice-modal'
    ];
    if (
        modalIds.some(id => {
            const el = document.getElementById(id);
            return el && !el.classList.contains('hidden');
        })
    )
        return;
    const matched = MOVE_LIST.find(k => MOVES[k].key === e.key);
    if (matched) handlePlayerMove(matched);
});

window.addEventListener(
    'click',
    () => {
        MusicEngine.unlockAndStart();
    },
    { once: true }
);

document.addEventListener('DOMContentLoaded', () => {
    SoundFX.init();
    syncAudioControlsUI();
    render();
});

if (document.readyState === 'complete' || document.readyState === 'interactive') {
    render();
}
