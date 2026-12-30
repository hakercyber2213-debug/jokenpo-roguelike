import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import {
    getAuth,
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updatePassword,
    reauthenticateWithCredential,
    EmailAuthProvider,
    deleteUser
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import {
    getFirestore,
    doc,
    getDoc,
    updateDoc,
    runTransaction,
    serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';

const NICK_REGEX = /^[a-zA-Z0-9_.-]{3,20}$/;

const app = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const db = getFirestore(app, FIREBASE_CONFIG.firestoreDatabaseId);

let syncTimer = null;
let pendingSaveSnapshot = null;
let isRegistering = false;

function handleFirestoreError(error, operationType, path) {
    const u = auth.currentUser;
    const errInfo = {
        error: error instanceof Error ? error.message : String(error),
        operationType,
        path,
        authInfo: {
            userId: u ? u.uid : null,
            email: u ? u.email : null,
            emailVerified: u ? u.emailVerified : null,
            isAnonymous: u ? u.isAnonymous : null,
            tenantId: u ? u.tenantId : null,
            providerInfo:
                u && Array.isArray(u.providerData)
                    ? u.providerData.map(p => ({
                          providerId: p.providerId,
                          email: p.email
                      }))
                    : []
        }
    };
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    return errInfo;
}

function generateLoginAlias() {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    return `u_${hex}@jokenpo-roguelike.app`;
}

function validateNickname(raw) {
    const trimmed = String(raw || '').trim();
    if (!NICK_REGEX.test(trimmed)) {
        return {
            ok: false,
            error: 'O nickname deve ter entre 3 e 20 caracteres (apenas letras, números, "_", "." ou "-").'
        };
    }
    return {
        ok: true,
        nickname: trimmed,
        nickKey: trimmed.toLowerCase()
    };
}

function mapAuthError(err) {
    const code = err && err.code ? err.code : '';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        return 'Nickname ou senha inválidos.';
    }
    if (code === 'auth/user-not-found') {
        return 'Nickname ou senha inválidos.';
    }
    if (code === 'auth/too-many-requests') {
        return 'Muitas tentativas seguidas. Aguarde um momento e tente novamente.';
    }
    if (code === 'auth/weak-password') {
        return 'A senha deve ter pelo menos 6 caracteres.';
    }
    if (code === 'auth/network-request-failed') {
        return 'Sem conexão com o servidor. Verifique sua internet e tente novamente.';
    }
    if (err && err.message === 'NICK_TAKEN') {
        return 'Este nickname já está em uso. Escolha outro.';
    }
    if (err && err.message === 'PROFILE_MISSING') {
        return 'Perfil da conta não encontrado. Tente entrar novamente.';
    }
    return 'Não foi possível completar a operação. Tente novamente.';
}

async function flushCloudSave() {
    if (syncTimer) {
        clearTimeout(syncTimer);
        syncTimer = null;
    }
    const user = auth.currentUser;
    if (!user || !accountState.loggedIn || !pendingSaveSnapshot) return;
    const payload = sanitizeSaveData(pendingSaveSnapshot);
    pendingSaveSnapshot = null;
    const userPath = `users/${user.uid}`;
    try {
        await updateDoc(doc(db, 'users', user.uid), {
            saveData: payload,
            updatedAt: serverTimestamp()
        });
    } catch (err) {
        handleFirestoreError(err, 'update', userPath);
    }
}

function scheduleCloudSync(data, immediate = false) {
    if (!accountState.loggedIn || !auth.currentUser) return;
    pendingSaveSnapshot = sanitizeSaveData(data);
    if (syncTimer) {
        clearTimeout(syncTimer);
        syncTimer = null;
    }
    if (immediate) {
        flushCloudSave();
        return;
    }
    syncTimer = setTimeout(() => {
        flushCloudSave();
    }, 350);
}

async function loadUserProfile(user) {
    const userPath = `users/${user.uid}`;
    try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (!snap.exists()) return null;
        return snap.data();
    } catch (err) {
        handleFirestoreError(err, 'get', userPath);
        throw err;
    }
}

async function registerWithNickname(rawNick, password, confirmPassword) {
    const check = validateNickname(rawNick);
    if (!check.ok) return { ok: false, error: check.error };
    if (!password || password.length < 6) {
        return { ok: false, error: 'A senha deve ter pelo menos 6 caracteres.' };
    }
    if (password !== confirmPassword) {
        return { ok: false, error: 'As senhas não conferem.' };
    }

    const nickPath = `nicknames/${check.nickKey}`;
    try {
        const existing = await getDoc(doc(db, 'nicknames', check.nickKey));
        if (existing.exists()) {
            return { ok: false, error: 'Este nickname já está em uso. Escolha outro.' };
        }
    } catch (err) {
        handleFirestoreError(err, 'get', nickPath);
        return { ok: false, error: 'Erro ao verificar disponibilidade do nickname.' };
    }

    const loginAlias = generateLoginAlias();
    const freshSave = sanitizeSaveData(defaultSave);
    isRegistering = true;
    let createdUser = null;

    try {
        const cred = await createUserWithEmailAndPassword(auth, loginAlias, password);
        createdUser = cred.user;
        const userRef = doc(db, 'users', createdUser.uid);
        const nickRef = doc(db, 'nicknames', check.nickKey);

        await runTransaction(db, async tx => {
            const nickSnap = await tx.get(nickRef);
            if (nickSnap.exists()) {
                throw new Error('NICK_TAKEN');
            }
            tx.set(nickRef, {
                nickname: check.nickname,
                loginAlias,
                updatedAt: serverTimestamp()
            });
            tx.set(userRef, {
                uid: createdUser.uid,
                nickname: check.nickname,
                nickKey: check.nickKey,
                loginAlias,
                saveData: freshSave,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
        });

        accountState.ready = true;
        accountState.loggedIn = true;
        accountState.uid = createdUser.uid;
        accountState.nickname = check.nickname;
        accountState.nickKey = check.nickKey;
        accountState.loginAlias = loginAlias;
        accountState.error = '';

        applySaveData(freshSave);
        try {
            localStorage.setItem(getScopedSaveKey(), JSON.stringify(saveData));
        } catch (e) {}

        currentScreen = 'menu';
        lastRenderedScreen = null;
        render();
        showToast(`Conta criada! Bem-vindo(a), ${check.nickname}!`, 'emerald');
        return { ok: true };
    } catch (err) {
        if (createdUser) {
            try {
                await deleteUser(createdUser);
            } catch (cleanupErr) {
                try {
                    await signOut(auth);
                } catch (e) {}
            }
        }
        if (err && err.code && String(err.code).startsWith('permission-denied')) {
            handleFirestoreError(
                err,
                'create',
                `users/${createdUser ? createdUser.uid : 'new'}`
            );
        }
        return { ok: false, error: mapAuthError(err) };
    } finally {
        isRegistering = false;
    }
}

async function loginWithNickname(rawNick, password) {
    const check = validateNickname(rawNick);
    if (!check.ok) return { ok: false, error: check.error };
    if (!password) {
        return { ok: false, error: 'Digite sua senha.' };
    }

    const nickPath = `nicknames/${check.nickKey}`;
    try {
        const nickSnap = await getDoc(doc(db, 'nicknames', check.nickKey));
        if (!nickSnap.exists()) {
            return { ok: false, error: 'Nickname ou senha inválidos.' };
        }
        const nickData = nickSnap.data();
        await signInWithEmailAndPassword(auth, nickData.loginAlias, password);
        return { ok: true };
    } catch (err) {
        if (err && err.code === 'permission-denied') {
            handleFirestoreError(err, 'get', nickPath);
        }
        return { ok: false, error: mapAuthError(err) };
    }
}

async function changeNickname(rawNewNick) {
    const user = auth.currentUser;
    if (!user || !accountState.loggedIn) {
        return { ok: false, error: 'Você precisa estar conectado.' };
    }
    const check = validateNickname(rawNewNick);
    if (!check.ok) return { ok: false, error: check.error };
    if (check.nickname === accountState.nickname) {
        return { ok: false, error: 'Você já está usando esse nickname.' };
    }

    await flushCloudSave();
    const userRef = doc(db, 'users', user.uid);
    const newNickRef = doc(db, 'nicknames', check.nickKey);

    try {
        await runTransaction(db, async tx => {
            const userSnap = await tx.get(userRef);
            if (!userSnap.exists()) {
                throw new Error('PROFILE_MISSING');
            }
            const userData = userSnap.data();
            const oldNickKey = userData.nickKey;

            if (check.nickKey === oldNickKey) {
                const sameRef = doc(db, 'nicknames', oldNickKey);
                tx.update(sameRef, {
                    nickname: check.nickname,
                    updatedAt: serverTimestamp()
                });
                tx.update(userRef, {
                    nickname: check.nickname,
                    updatedAt: serverTimestamp()
                });
            } else {
                const newSnap = await tx.get(newNickRef);
                if (newSnap.exists()) {
                    throw new Error('NICK_TAKEN');
                }
                const oldRef = doc(db, 'nicknames', oldNickKey);
                tx.set(newNickRef, {
                    nickname: check.nickname,
                    loginAlias: userData.loginAlias,
                    updatedAt: serverTimestamp()
                });
                tx.delete(oldRef);
                tx.update(userRef, {
                    nickname: check.nickname,
                    nickKey: check.nickKey,
                    updatedAt: serverTimestamp()
                });
            }
        });

        accountState.nickname = check.nickname;
        accountState.nickKey = check.nickKey;
        return { ok: true, nickname: check.nickname };
    } catch (err) {
        if (err && err.code === 'permission-denied') {
            handleFirestoreError(err, 'update', `users/${user.uid}`);
        }
        return { ok: false, error: mapAuthError(err) };
    }
}

async function changePassword(currentPassword, newPassword, confirmPassword) {
    const user = auth.currentUser;
    if (!user || !accountState.loggedIn || !user.email) {
        return { ok: false, error: 'Você precisa estar conectado.' };
    }
    if (!currentPassword) {
        return { ok: false, error: 'Digite sua senha atual.' };
    }
    if (!newPassword || newPassword.length < 6) {
        return { ok: false, error: 'A nova senha deve ter pelo menos 6 caracteres.' };
    }
    if (newPassword !== confirmPassword) {
        return { ok: false, error: 'A confirmação da nova senha não confere.' };
    }
    if (currentPassword === newPassword) {
        return { ok: false, error: 'A nova senha precisa ser diferente da atual.' };
    }

    try {
        const credential = EmailAuthProvider.credential(user.email, currentPassword);
        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, newPassword);
        return { ok: true };
    } catch (err) {
        const code = err && err.code ? err.code : '';
        if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
            return { ok: false, error: 'Senha atual incorreta.' };
        }
        return { ok: false, error: mapAuthError(err) };
    }
}

async function resetAccountProgress() {
    const user = auth.currentUser;
    if (!user || !accountState.loggedIn) {
        return { ok: false, error: 'Você precisa estar conectado.' };
    }
    if (syncTimer) {
        clearTimeout(syncTimer);
        syncTimer = null;
    }
    pendingSaveSnapshot = null;

    const cleanSave = sanitizeSaveData(defaultSave);
    const userPath = `users/${user.uid}`;
    try {
        await updateDoc(doc(db, 'users', user.uid), {
            saveData: cleanSave,
            updatedAt: serverTimestamp()
        });
        applySaveData(cleanSave);
        try {
            localStorage.setItem(getScopedSaveKey(), JSON.stringify(saveData));
        } catch (e) {}
        runState = null;
        return { ok: true };
    } catch (err) {
        handleFirestoreError(err, 'update', userPath);
        return { ok: false, error: 'Erro ao resetar o progresso na nuvem. Tente novamente.' };
    }
}

async function logoutAccount() {
    await flushCloudSave();
    try {
        await signOut(auth);
    } catch (e) {}
}

onAuthStateChanged(auth, async user => {
    if (isRegistering) return;

    if (!user) {
        accountState.ready = true;
        accountState.loggedIn = false;
        accountState.uid = null;
        accountState.nickname = '';
        accountState.nickKey = '';
        accountState.loginAlias = '';
        runState = null;
        applySaveData(defaultSave);
        if (typeof closeAccountDrawer === 'function') closeAccountDrawer();
        currentScreen = 'auth';
        lastRenderedScreen = null;
        render();
        return;
    }

    try {
        const profile = await loadUserProfile(user);
        if (!profile) {
            await signOut(auth);
            return;
        }
        accountState.ready = true;
        accountState.loggedIn = true;
        accountState.uid = user.uid;
        accountState.nickname = profile.nickname;
        accountState.nickKey = profile.nickKey;
        accountState.loginAlias = profile.loginAlias;
        accountState.error = '';

        applySaveData(profile.saveData);
        try {
            localStorage.setItem(getScopedSaveKey(), JSON.stringify(saveData));
        } catch (e) {}

        if (currentScreen === 'auth') {
            currentScreen = 'menu';
            lastRenderedScreen = null;
        }
        render();
    } catch (err) {
        accountState.ready = true;
        accountState.loggedIn = false;
        accountState.error = 'Erro ao carregar dados da conta no Firebase.';
        currentScreen = 'auth';
        lastRenderedScreen = null;
        render();
    }
});

window.AccountService = {
    registerWithNickname,
    loginWithNickname,
    changeNickname,
    changePassword,
    resetAccountProgress,
    logoutAccount,
    scheduleCloudSync,
    flushCloudSave,
    validateNickname
};
