function openRelicsModal() {
    if (!runState) return;
    SoundFX.click();
    document.getElementById('relics-modal-title').textContent =
        `✨ Relíquias (${runState.relics.length}/${getMaxRelicSize()})`;
    const body = document.getElementById('relics-modal-body');
    body.innerHTML =
        runState.relics.length === 0
            ? `
                  <div class="text-center text-slate-400 text-sm py-6">
                      Nenhuma relíquia equipada ainda.
                  </div>
              `
            : runState.relics
                  .map(
                      r => `
                          <div
                              class="flex items-center gap-3 bg-slate-900/80 border ${r.upgraded ? 'upgraded-card' : 'border-slate-800'} rounded-2xl p-3"
                          >
                              <span class="text-2xl">${r.icon}</span>
                              <div>
                                  <div class="font-bold text-sm text-white">
                                      ${r.name}${r.upgraded ? ' <span class="text-amber-300">+1</span>' : ''}
                                  </div>
                                  <div class="text-xs text-slate-400">${getRelicDesc(r)}</div>
                              </div>
                          </div>
                      `
                  )
                  .join('');
    const m = document.getElementById('relics-modal');
    m.classList.remove('hidden');
    m.classList.add('flex');
}

function closeRelicsModal() {
    const m = document.getElementById('relics-modal');
    m.classList.add('hidden');
    m.classList.remove('flex');
}

function toggleAudioMenu(e) {
    if (e) e.stopPropagation();
    SoundFX.click();
    const pop = document.getElementById('audio-popover');
    if (!pop) return;
    if (pop.classList.contains('hidden')) {
        syncAudioControlsUI();
        pop.classList.remove('hidden');
    } else pop.classList.add('hidden');
}

function closeAudioMenu() {
    const pop = document.getElementById('audio-popover');
    if (pop) pop.classList.add('hidden');
}

function syncAudioControlsUI() {
    const mSlider = document.getElementById('music-vol-slider');
    const sSlider = document.getElementById('sfx-vol-slider');
    const mVal = document.getElementById('music-vol-val');
    const sVal = document.getElementById('sfx-vol-val');
    const muteBtn = document.getElementById('audio-mute-toggle-btn');
    const mPct = Math.round(MusicEngine.musicVol * 100);
    const sPct = Math.round(SoundFX.sfxVol * 100);
    if (mSlider) mSlider.value = mPct;
    if (sSlider) sSlider.value = sPct;
    if (mVal) mVal.textContent = `${mPct}%`;
    if (sVal) sVal.textContent = `${sPct}%`;
    if (muteBtn) muteBtn.innerHTML = SoundFX.muted ? '🔊 Ativar Áudio' : '🔇 Mutar Tudo';
    MusicEngine.updateTrackLabel();
    document.querySelectorAll('.audio-icon-btn').forEach(btn => {
        btn.textContent = SoundFX.muted ? '🔇' : '🔊';
    });
}

function setMusicVolume(val) {
    MusicEngine.musicVol = Math.max(0, Math.min(1, Number(val) / 100));
    saveData.musicVol = MusicEngine.musicVol;
    if (MusicEngine.musicVol > 0 && SoundFX.muted) {
        SoundFX.muted = false;
        saveData.muted = false;
    }
    persistSave();
    syncAudioControlsUI();
}

function setSfxVolume(val) {
    SoundFX.sfxVol = Math.max(0, Math.min(1, Number(val) / 100));
    saveData.sfxVol = SoundFX.sfxVol;
    if (SoundFX.sfxVol > 0 && SoundFX.muted) {
        SoundFX.muted = false;
        saveData.muted = false;
    }
    persistSave();
    syncAudioControlsUI();
}

function toggleMute() {
    SoundFX.muted = !SoundFX.muted;
    saveData.muted = SoundFX.muted;
    persistSave();
    if (!SoundFX.muted) SoundFX.click();
    syncAudioControlsUI();
}

function triggerScreenShake() {
    const root = document.getElementById('app-root');
    if (!root) return;
    root.classList.remove('animate-shake');
    void root.offsetWidth;
    root.classList.add('animate-shake');
}

function spawnFloatingText(containerId, text, colorClasses) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const span = document.createElement('span');
    span.className = `floating-text ${colorClasses}`;
    span.style.left = '50%';
    span.style.top = '15%';
    span.textContent = text;
    el.appendChild(span);
    setTimeout(() => span.remove(), 950);
}

function showToast(message, color = 'purple') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const colors = {
        purple: 'bg-purple-950/95 border-purple-500 text-purple-200',
        emerald: 'bg-emerald-950/95 border-emerald-500 text-emerald-200',
        rose: 'bg-rose-950/95 border-rose-500 text-rose-200',
        amber: 'bg-amber-950/95 border-amber-400 text-amber-200'
    };
    const toast = document.createElement('div');
    toast.className = `px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold shadow-xl animate-fade-in ${colors[color] || colors.purple}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s';
        setTimeout(() => toast.remove(), 300);
    }, 2300);
}

function openConfirmModal(title, message, onConfirm) {
    const modal = document.getElementById('custom-modal');
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-message').textContent = message;
    const close = () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    };
    document.getElementById('modal-cancel').onclick = () => {
        SoundFX.click();
        close();
    };
    document.getElementById('modal-confirm').onclick = () => {
        SoundFX.click();
        close();
        onConfirm();
    };
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}
