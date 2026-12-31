import {
    EmailAuthProvider,
    User,
    createUserWithEmailAndPassword,
    deleteUser,
    onAuthStateChanged,
    reauthenticateWithCredential,
    signInWithEmailAndPassword,
    signOut,
    updatePassword
} from 'firebase/auth';
import {
    doc,
    getDoc,
    runTransaction,
    serverTimestamp,
    updateDoc
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase-client';
import { defaultSave, sanitizeSaveData } from '@/state/save-utils';
import { SaveData } from '@/types/game';

const NICK_REGEX = /^[a-zA-Z0-9_.-]{3,20}$/;

let syncTimer: ReturnType<typeof setTimeout> | null = null;
let pendingSaveSnapshot: SaveData | null = null;
let isRegistering = false;

export interface UserProfileDoc {
    uid: string;
    nickname: string;
    nickKey: string;
    loginAlias: string;
    saveData: SaveData;
}

export interface ServiceResult {
    ok: boolean;
    error?: string;
    nickname?: string;
    profile?: UserProfileDoc;
}

export type NickValidationResult =
    | { ok: true; nickname: string; nickKey: string }
    | { ok: false; error: string };

function getErrorCode(err: unknown): string {
    if (err && typeof err === 'object' && 'code' in err) {
        return String((err as { code?: unknown }).code || '');
    }
    return '';
}

function getErrorMessage(err: unknown): string {
    if (err instanceof Error) return err.message;
    return String(err || '');
}

export function handleFirestoreError(
    error: unknown,
    operationType: 'create' | 'update' | 'delete' | 'get' | 'list' | 'write',
    path: string | null
) {
    const u = auth.currentUser;
    const errInfo = {
        error: getErrorMessage(error),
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

function generateLoginAlias(): string {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    return `u_${hex}@jokenpo-roguelike.app`;
}

export function validateNickname(raw: string): NickValidationResult {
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

function mapAuthError(err: unknown): string {
    const code = getErrorCode(err);
    const msg = getErrorMessage(err);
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
    if (msg === 'NICK_TAKEN') {
        return 'Este nickname já está em uso. Escolha outro.';
    }
    if (msg === 'PROFILE_MISSING') {
        return 'Perfil da conta não encontrado. Tente entrar novamente.';
    }
    return 'Não foi possível completar a operação. Tente novamente.';
}

export async function flushCloudSave(isLoggedIn: boolean): Promise<void> {
    if (syncTimer) {
        clearTimeout(syncTimer);
        syncTimer = null;
    }
    const user = auth.currentUser;
    if (!user || !isLoggedIn || !pendingSaveSnapshot) return;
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

export function scheduleCloudSync(
    data: SaveData,
    isLoggedIn: boolean,
    immediate = false
): void {
    if (!isLoggedIn || !auth.currentUser) return;
    pendingSaveSnapshot = sanitizeSaveData(data);
    if (syncTimer) {
        clearTimeout(syncTimer);
        syncTimer = null;
    }
    if (immediate) {
        void flushCloudSave(isLoggedIn);
        return;
    }
    syncTimer = setTimeout(() => {
        void flushCloudSave(isLoggedIn);
    }, 350);
}

export async function loadUserProfile(user: User): Promise<UserProfileDoc | null> {
    const userPath = `users/${user.uid}`;
    try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (!snap.exists()) return null;
        const data = snap.data();
        return {
            uid: String(data.uid || user.uid),
            nickname: String(data.nickname || ''),
            nickKey: String(data.nickKey || ''),
            loginAlias: String(data.loginAlias || user.email || ''),
            saveData: sanitizeSaveData(data.saveData)
        };
    } catch (err) {
        handleFirestoreError(err, 'get', userPath);
        throw err;
    }
}

export async function registerWithNickname(
    rawNick: string,
    password: string,
    confirmPassword: string
): Promise<ServiceResult> {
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
            return {
                ok: false,
                error: 'Este nickname já está em uso. Escolha outro.'
            };
        }
    } catch (err) {
        handleFirestoreError(err, 'get', nickPath);
        return { ok: false, error: 'Erro ao verificar disponibilidade do nickname.' };
    }

    const loginAlias = generateLoginAlias();
    const freshSave = sanitizeSaveData(defaultSave);
    isRegistering = true;
    let createdUser: User | null = null;

    try {
        const cred = await createUserWithEmailAndPassword(auth, loginAlias, password);
        createdUser = cred.user;
        const uid = createdUser.uid;
        const userRef = doc(db, 'users', uid);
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
                uid,
                nickname: check.nickname,
                nickKey: check.nickKey,
                loginAlias,
                saveData: freshSave,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            });
        });

        return {
            ok: true,
            nickname: check.nickname,
            profile: {
                uid,
                nickname: check.nickname,
                nickKey: check.nickKey,
                loginAlias,
                saveData: freshSave
            }
        };
    } catch (err) {
        if (createdUser) {
            try {
                await deleteUser(createdUser);
            } catch {
                try {
                    await signOut(auth);
                } catch {}
            }
        }
        if (getErrorCode(err).startsWith('permission-denied')) {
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

export async function loginWithNickname(
    rawNick: string,
    password: string
): Promise<ServiceResult> {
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
        await signInWithEmailAndPassword(auth, String(nickData.loginAlias), password);
        return { ok: true };
    } catch (err) {
        if (getErrorCode(err) === 'permission-denied') {
            handleFirestoreError(err, 'get', nickPath);
        }
        return { ok: false, error: mapAuthError(err) };
    }
}

export async function changeAccountNickname(
    rawNewNick: string,
    currentNickname: string,
    isLoggedIn: boolean
): Promise<ServiceResult> {
    const user = auth.currentUser;
    if (!user || !isLoggedIn) {
        return { ok: false, error: 'Você precisa estar conectado.' };
    }
    const check = validateNickname(rawNewNick);
    if (!check.ok) return { ok: false, error: check.error };
    if (check.nickname === currentNickname) {
        return { ok: false, error: 'Você já está usando esse nickname.' };
    }

    await flushCloudSave(isLoggedIn);
    const userRef = doc(db, 'users', user.uid);
    const newNickRef = doc(db, 'nicknames', check.nickKey);

    try {
        await runTransaction(db, async tx => {
            const userSnap = await tx.get(userRef);
            if (!userSnap.exists()) {
                throw new Error('PROFILE_MISSING');
            }
            const userData = userSnap.data();
            const oldNickKey = String(userData.nickKey);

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
                    loginAlias: String(userData.loginAlias),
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

        return { ok: true, nickname: check.nickname };
    } catch (err) {
        if (getErrorCode(err) === 'permission-denied') {
            handleFirestoreError(err, 'update', `users/${user.uid}`);
        }
        return { ok: false, error: mapAuthError(err) };
    }
}

export async function changeAccountPassword(
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
    isLoggedIn: boolean
): Promise<ServiceResult> {
    const user = auth.currentUser;
    if (!user || !isLoggedIn || !user.email) {
        return { ok: false, error: 'Você precisa estar conectado.' };
    }
    if (!currentPassword) {
        return { ok: false, error: 'Digite sua senha atual.' };
    }
    if (!newPassword || newPassword.length < 6) {
        return {
            ok: false,
            error: 'A nova senha deve ter pelo menos 6 caracteres.'
        };
    }
    if (newPassword !== confirmPassword) {
        return { ok: false, error: 'A confirmação da nova senha não confere.' };
    }
    if (currentPassword === newPassword) {
        return {
            ok: false,
            error: 'A nova senha precisa ser diferente da atual.'
        };
    }

    try {
        const credential = EmailAuthProvider.credential(user.email, currentPassword);
        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, newPassword);
        return { ok: true };
    } catch (err) {
        const code = getErrorCode(err);
        if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
            return { ok: false, error: 'Senha atual incorreta.' };
        }
        return { ok: false, error: mapAuthError(err) };
    }
}

export async function resetCloudAccountProgress(
    isLoggedIn: boolean
): Promise<{ ok: boolean; error?: string; cleanSave?: SaveData }> {
    const user = auth.currentUser;
    if (!user || !isLoggedIn) {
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
        return { ok: true, cleanSave };
    } catch (err) {
        handleFirestoreError(err, 'update', userPath);
        return {
            ok: false,
            error: 'Erro ao resetar o progresso na nuvem. Tente novamente.'
        };
    }
}

export async function logoutCloudAccount(isLoggedIn: boolean): Promise<void> {
    await flushCloudSave(isLoggedIn);
    try {
        await signOut(auth);
    } catch {}
}

export function subscribeToAuthState(
    onSignedOut: () => void,
    onSignedIn: (profile: UserProfileDoc) => void,
    onProfileError: (msg: string) => void
): () => void {
    return onAuthStateChanged(auth, async user => {
        if (isRegistering) return;
        if (!user) {
            onSignedOut();
            return;
        }
        try {
            const profile = await loadUserProfile(user);
            if (!profile) {
                await signOut(auth);
                return;
            }
            onSignedIn(profile);
        } catch {
            onProfileError('Erro ao carregar dados da conta na nuvem.');
        }
    });
}
