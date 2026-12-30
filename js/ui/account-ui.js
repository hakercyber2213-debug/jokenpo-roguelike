function escapeHtml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function renderAuthScreen(anim = '') {
    if (!accountState.ready) {
        return `
            <div class="w-full max-w-md mx-auto ${anim} py-8">
                <div
                    class="bg-panel/95 border border-purple-500/40 rounded-3xl p-8 text-center shadow-2xl glow-purple"
                >
                    <div class="text-4xl mb-3 animate-float">🏰</div>
                    <h1
                        class="font-display text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-purple-300 to-cyan-300 mb-2"
                    >
                        JOKENPÔ ROGUELIKE
                    </h1>
                    <p class="text-xs text-slate-300">Conectando sua conta à Torre...</p>
                </div>
            </div>
        `;
    }

    const isRegister = accountState.authTab === 'register';
    const errHtml = accountState.error
        ? `
              <div
                  role="alert"
                  class="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs font-semibold text-left"
              >
                  ⚠️ ${escapeHtml(accountState.error)}
              </div>
          `
        : '';

    return `
        <div class="w-full max-w-md mx-auto ${anim} py-4">
            <div class="flex justify-end mb-4">${renderAudioBtn()}</div>

            <div
                class="bg-panel/95 border border-purple-500/40 rounded-3xl p-6 sm:p-7 shadow-2xl glow-purple"
            >
                <div class="text-center mb-5">
                    <div class="flex justify-center gap-3 text-2xl mb-3">
                        <span class="p-2 bg-slate-900/80 rounded-xl border border-amber-500/40">
                            🪨
                        </span>
                        <span class="p-2 bg-slate-900/80 rounded-xl border border-cyan-500/40">
                            📜
                        </span>
                        <span class="p-2 bg-slate-900/80 rounded-xl border border-rose-500/40">
                            ✂️
                        </span>
                    </div>
                    <h1
                        class="font-display text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-purple-300 to-cyan-300"
                    >
                        JOKENPÔ ROGUELIKE
                    </h1>
                    <p
                        class="font-display text-[11px] tracking-widest text-slate-400 uppercase mt-0.5"
                    >
                        A Torre dos Bosses
                    </p>
                </div>

                <div class="grid grid-cols-2 gap-1.5 bg-slate-900/90 p-1 rounded-2xl border border-slate-800 mb-5">
                    <button
                        type="button"
                        onclick="setAuthTab('login')"
                        ${accountState.busy ? 'disabled' : ''}
                        class="py-2 rounded-xl text-xs font-extrabold transition ${!isRegister ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'}"
                    >
                        🔑 Entrar
                    </button>
                    <button
                        type="button"
                        onclick="setAuthTab('register')"
                        ${accountState.busy ? 'disabled' : ''}
                        class="py-2 rounded-xl text-xs font-extrabold transition ${isRegister ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'}"
                    >
                        ✨ Criar Conta
                    </button>
                </div>

                ${errHtml}

                <form id="auth-form" onsubmit="handleAuthSubmit(event)" class="space-y-3.5">
                    <div>
                        <label
                            for="auth-nickname"
                            class="block text-xs font-bold text-slate-300 mb-1"
                        >
                            Nickname
                        </label>
                        <input
                            id="auth-nickname"
                            type="text"
                            required
                            minlength="3"
                            maxlength="20"
                            autocomplete="username"
                            placeholder="Ex.: MestrePedra99"
                            class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700 focus:border-purple-400 focus:outline-none text-sm text-white placeholder-slate-500"
                        >
                        <p class="text-[10px] text-slate-400 mt-1">
                            3 a 20 caracteres (letras, números, _, . ou -)
                        </p>
                    </div>

                    <div>
                        <label
                            for="auth-password"
                            class="block text-xs font-bold text-slate-300 mb-1"
                        >
                            Senha
                        </label>
                        <input
                            id="auth-password"
                            type="password"
                            required
                            minlength="6"
                            autocomplete="${isRegister ? 'new-password' : 'current-password'}"
                            placeholder="Mínimo 6 caracteres"
                            class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700 focus:border-purple-400 focus:outline-none text-sm text-white placeholder-slate-500"
                        >
                    </div>

                    ${
                        isRegister
                            ? `
                                  <div>
                                      <label
                                          for="auth-password-confirm"
                                          class="block text-xs font-bold text-slate-300 mb-1"
                                      >
                                          Confirmar Senha
                                      </label>
                                      <input
                                          id="auth-password-confirm"
                                          type="password"
                                          required
                                          minlength="6"
                                          autocomplete="new-password"
                                          placeholder="Digite a senha novamente"
                                          class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700 focus:border-purple-400 focus:outline-none text-sm text-white placeholder-slate-500"
                                      >
                                  </div>
                              `
                            : ''
                    }

                    <button
                        type="submit"
                        ${accountState.busy ? 'disabled' : ''}
                        class="btn-arcade w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-rose-600 text-white font-extrabold text-sm shadow-lg glow-purple mt-2"
                    >
                        ${
                            accountState.busy
                                ? '⏳ Aguarde...'
                                : isRegister
                                  ? '✨ Criar Conta & Entrar'
                                  : '⚔️ Entrar na Torre'
                        }
                    </button>
                </form>

                <p class="text-[11px] text-slate-400 text-center mt-4">
                    Seu progresso é salvo automaticamente na nuvem com sua conta.
                </p>
            </div>
        </div>
    `;
}

function setAuthTab(tab) {
    if (accountState.busy) return;
    SoundFX.click();
    accountState.authTab = tab === 'register' ? 'register' : 'login';
    accountState.error = '';
    render(true);
}

async function handleAuthSubmit(event) {
    event.preventDefault();
    if (accountState.busy || !window.AccountService) return;
    const nickEl = document.getElementById('auth-nickname');
    const passEl = document.getElementById('auth-password');
    const confEl = document.getElementById('auth-password-confirm');
    const nickname = nickEl ? nickEl.value : '';
    const password = passEl ? passEl.value : '';
    const confirmPassword = confEl ? confEl.value : '';

    accountState.busy = true;
    accountState.error = '';
    render(true);

    let res;
    if (accountState.authTab === 'register') {
        res = await window.AccountService.registerWithNickname(
            nickname,
            password,
            confirmPassword
        );
    } else {
        res = await window.AccountService.loginWithNickname(nickname, password);
    }

    accountState.busy = false;
    if (!res || !res.ok) {
        accountState.error = (res && res.error) || 'Não foi possível entrar.';
        SoundFX.error();
        render(true);
        const retryNick = document.getElementById('auth-nickname');
        if (retryNick) retryNick.value = nickname;
    } else {
        SoundFX.click();
    }
}

function openAccountDrawer() {
    if (!accountState.loggedIn) return;
    SoundFX.click();
    const nickEl = document.getElementById('drawer-nickname');
    const statsEl = document.getElementById('drawer-account-stats');
    if (nickEl) nickEl.textContent = accountState.nickname;
    if (statsEl) {
        statsEl.innerHTML = `
            <div class="bg-slate-900/90 border border-slate-800 rounded-xl p-2 text-center">
                <div class="text-[10px] text-slate-400">Fragmentos</div>
                <div class="text-xs font-extrabold text-amber-300">💎 ${saveData.fragments}</div>
            </div>
            <div class="bg-slate-900/90 border border-slate-800 rounded-xl p-2 text-center">
                <div class="text-[10px] text-slate-400">Melhor Andar</div>
                <div class="text-xs font-extrabold text-cyan-300">
                    ${saveData.bestFloor > 0 ? `Andar ${saveData.bestFloor}` : '—'}
                </div>
            </div>
            <div class="bg-slate-900/90 border border-slate-800 rounded-xl p-2 text-center">
                <div class="text-[10px] text-slate-400">Vitórias</div>
                <div class="text-xs font-extrabold text-emerald-300">${saveData.victories}</div>
            </div>
        `;
    }
    const drawer = document.getElementById('account-drawer');
    if (drawer) {
        drawer.classList.remove('hidden');
        drawer.classList.add('flex');
    }
}

function closeAccountDrawer() {
    const drawer = document.getElementById('account-drawer');
    if (drawer) {
        drawer.classList.add('hidden');
        drawer.classList.remove('flex');
    }
}

function openChangeNicknameModal() {
    if (!accountState.loggedIn) return;
    SoundFX.click();
    document.getElementById('account-action-title').textContent = '✏️ Mudar Nickname';
    document.getElementById('account-action-body').innerHTML = `
        <form onsubmit="handleChangeNicknameSubmit(event)" class="space-y-3.5">
            <div
                id="account-action-error"
                role="alert"
                class="hidden px-3 py-2 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs font-semibold"
            ></div>
            <div>
                <label
                    for="new-nickname-input"
                    class="block text-xs font-bold text-slate-300 mb-1"
                >
                    Novo Nickname
                </label>
                <input
                    id="new-nickname-input"
                    type="text"
                    required
                    minlength="3"
                    maxlength="20"
                    value="${escapeHtml(accountState.nickname)}"
                    class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
                >
                <p class="text-[10px] text-slate-400 mt-1">
                    3 a 20 caracteres (letras, números, _, . ou -)
                </p>
            </div>
            <div class="flex justify-end gap-2 pt-1">
                <button
                    type="button"
                    onclick="closeAccountActionModal()"
                    class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                >
                    Cancelar
                </button>
                <button
                    id="account-action-submit"
                    type="submit"
                    class="btn-arcade px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold"
                >
                    Salvar Nickname
                </button>
            </div>
        </form>
    `;
    const modal = document.getElementById('account-action-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    const inp = document.getElementById('new-nickname-input');
    if (inp) inp.focus();
}

async function handleChangeNicknameSubmit(event) {
    event.preventDefault();
    if (!window.AccountService) return;
    const inp = document.getElementById('new-nickname-input');
    const errEl = document.getElementById('account-action-error');
    const btn = document.getElementById('account-action-submit');
    if (!inp || !btn) return;

    btn.disabled = true;
    btn.textContent = 'Salvando...';
    if (errEl) errEl.classList.add('hidden');

    const res = await window.AccountService.changeNickname(inp.value);
    if (!res || !res.ok) {
        SoundFX.error();
        btn.disabled = false;
        btn.textContent = 'Salvar Nickname';
        if (errEl) {
            errEl.textContent = `⚠️ ${(res && res.error) || 'Erro ao alterar nickname.'}`;
            errEl.classList.remove('hidden');
        }
        return;
    }

    SoundFX.buy();
    closeAccountActionModal();
    const nickEl = document.getElementById('drawer-nickname');
    if (nickEl) nickEl.textContent = accountState.nickname;
    showToast(`Nickname alterado para ${accountState.nickname}!`, 'emerald');
    render(true);
}

function openChangePasswordModal() {
    if (!accountState.loggedIn) return;
    SoundFX.click();
    document.getElementById('account-action-title').textContent = '🔑 Mudar Senha';
    document.getElementById('account-action-body').innerHTML = `
        <form onsubmit="handleChangePasswordSubmit(event)" class="space-y-3">
            <div
                id="account-action-error"
                role="alert"
                class="hidden px-3 py-2 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs font-semibold"
            ></div>
            <div>
                <label
                    for="cur-password-input"
                    class="block text-xs font-bold text-slate-300 mb-1"
                >
                    Senha Atual
                </label>
                <input
                    id="cur-password-input"
                    type="password"
                    required
                    autocomplete="current-password"
                    class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-purple-400 focus:outline-none text-sm text-white"
                >
            </div>
            <div>
                <label
                    for="new-password-input"
                    class="block text-xs font-bold text-slate-300 mb-1"
                >
                    Nova Senha
                </label>
                <input
                    id="new-password-input"
                    type="password"
                    required
                    minlength="6"
                    autocomplete="new-password"
                    placeholder="Mínimo 6 caracteres"
                    class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-purple-400 focus:outline-none text-sm text-white placeholder-slate-500"
                >
            </div>
            <div>
                <label
                    for="conf-password-input"
                    class="block text-xs font-bold text-slate-300 mb-1"
                >
                    Confirmar Nova Senha
                </label>
                <input
                    id="conf-password-input"
                    type="password"
                    required
                    minlength="6"
                    autocomplete="new-password"
                    class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-purple-400 focus:outline-none text-sm text-white"
                >
            </div>
            <div class="flex justify-end gap-2 pt-1">
                <button
                    type="button"
                    onclick="closeAccountActionModal()"
                    class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                >
                    Cancelar
                </button>
                <button
                    id="account-action-submit"
                    type="submit"
                    class="btn-arcade px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-extrabold"
                >
                    Atualizar Senha
                </button>
            </div>
        </form>
    `;
    const modal = document.getElementById('account-action-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    const inp = document.getElementById('cur-password-input');
    if (inp) inp.focus();
}

async function handleChangePasswordSubmit(event) {
    event.preventDefault();
    if (!window.AccountService) return;
    const curEl = document.getElementById('cur-password-input');
    const newEl = document.getElementById('new-password-input');
    const confEl = document.getElementById('conf-password-input');
    const errEl = document.getElementById('account-action-error');
    const btn = document.getElementById('account-action-submit');
    if (!curEl || !newEl || !confEl || !btn) return;

    btn.disabled = true;
    btn.textContent = 'Atualizando...';
    if (errEl) errEl.classList.add('hidden');

    const res = await window.AccountService.changePassword(
        curEl.value,
        newEl.value,
        confEl.value
    );
    if (!res || !res.ok) {
        SoundFX.error();
        btn.disabled = false;
        btn.textContent = 'Atualizar Senha';
        if (errEl) {
            errEl.textContent = `⚠️ ${(res && res.error) || 'Erro ao alterar senha.'}`;
            errEl.classList.remove('hidden');
        }
        return;
    }

    SoundFX.buy();
    closeAccountActionModal();
    showToast('🔑 Senha atualizada com sucesso!', 'emerald');
}

function closeAccountActionModal() {
    const modal = document.getElementById('account-action-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

function openResetAccountModal() {
    if (!accountState.loggedIn) return;
    SoundFX.click();
    const inp = document.getElementById('reset-account-input');
    const btn = document.getElementById('reset-account-confirm');
    const errEl = document.getElementById('reset-account-error');
    if (inp) inp.value = '';
    if (btn) {
        btn.disabled = true;
        btn.textContent = '🗑️ Resetar Conta';
    }
    if (errEl) errEl.classList.add('hidden');
    const modal = document.getElementById('reset-account-modal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }
    if (inp) inp.focus();
}

function closeResetAccountModal() {
    const modal = document.getElementById('reset-account-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

function onResetAccountInput() {
    const inp = document.getElementById('reset-account-input');
    const btn = document.getElementById('reset-account-confirm');
    if (!inp || !btn) return;
    btn.disabled = inp.value.trim() !== 'DELETAR';
}

async function confirmResetAccountWithWord() {
    const inp = document.getElementById('reset-account-input');
    const btn = document.getElementById('reset-account-confirm');
    const errEl = document.getElementById('reset-account-error');
    if (!inp || inp.value.trim() !== 'DELETAR' || !window.AccountService) return;

    if (btn) {
        btn.disabled = true;
        btn.textContent = 'Resetando...';
    }
    if (errEl) errEl.classList.add('hidden');

    const res = await window.AccountService.resetAccountProgress();
    if (!res || !res.ok) {
        SoundFX.error();
        if (btn) {
            btn.disabled = false;
            btn.textContent = '🗑️ Resetar Conta';
        }
        if (errEl) {
            errEl.textContent = `⚠️ ${(res && res.error) || 'Erro ao resetar a conta.'}`;
            errEl.classList.remove('hidden');
        }
        return;
    }

    SoundFX.curse();
    closeResetAccountModal();
    closeAccountDrawer();
    showToast('Conta resetada com sucesso.', 'rose');
    render(true);
}

async function handleLogoutClick() {
    if (!window.AccountService) return;
    SoundFX.click();
    closeAccountDrawer();
    await window.AccountService.logoutAccount();
    showToast('Você saiu da sua conta.', 'purple');
}
