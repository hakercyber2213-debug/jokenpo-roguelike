'use client';

import { FormEvent, useEffect, useState } from 'react';
import AudioButton from '@/components/AudioButton';
import { setAuthTab, submitAuthForm } from '@/systems/progression-system';
import { setTransferRecoveryMode } from '@/systems/store';
import { AccountState } from '@/types/game';

interface AuthScreenProps {
    accountState: AccountState;
    muted: boolean;
    audioOpen: boolean;
}

export default function AuthScreen({
    accountState,
    muted,
    audioOpen
}: AuthScreenProps) {
    const [nickname, setNickname] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showTransferHint, setShowTransferHint] = useState(false);

    useEffect(() => {
        if (accountState.authTab === 'register') {
            setShowTransferHint(false);
        } else if (accountState.error === 'Nickname ou senha inválidos.') {
            setShowTransferHint(true);
        }
    }, [accountState.authTab, accountState.error]);

    if (!accountState.ready) {
        return (
            <div className="w-full max-w-md mx-auto animate-fade-in py-8">
                <div className="bg-panel/95 border border-purple-500/40 rounded-3xl p-8 text-center shadow-2xl glow-purple">
                    <div className="text-4xl mb-3 animate-float">🏰</div>
                    <h1 className="font-display text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-purple-300 to-cyan-300 mb-2">
                        JOKENPÔ ROGUELIKE
                    </h1>
                    <p className="text-xs text-slate-300">
                        Conectando sua conta à Torre...
                    </p>
                </div>
            </div>
        );
    }

    const isRegister = accountState.authTab === 'register';

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        await submitAuthForm(nickname, password, confirmPassword);
    };

    return (
        <div className="w-full max-w-md mx-auto animate-fade-in py-4">
            <div className="flex justify-end mb-4">
                <AudioButton muted={muted} audioOpen={audioOpen} />
            </div>

            <div className="bg-panel/95 border border-purple-500/40 rounded-3xl p-6 sm:p-7 shadow-2xl glow-purple">
                <div className="text-center mb-5">
                    <div className="flex justify-center gap-3 text-2xl mb-3">
                        <span className="p-2 bg-slate-900/80 rounded-xl border border-amber-500/40">
                            🪨
                        </span>
                        <span className="p-2 bg-slate-900/80 rounded-xl border border-cyan-500/40">
                            📜
                        </span>
                        <span className="p-2 bg-slate-900/80 rounded-xl border border-rose-500/40">
                            ✂️
                        </span>
                    </div>
                    <h1 className="font-display text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-purple-300 to-cyan-300">
                        JOKENPÔ ROGUELIKE
                    </h1>
                    <p className="font-display text-[11px] tracking-widest text-slate-400 uppercase mt-0.5">
                        A Torre dos Bosses
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-1.5 bg-slate-900/90 p-1 rounded-2xl border border-slate-800 mb-5">
                    <button
                        type="button"
                        onClick={() => setAuthTab('login')}
                        disabled={accountState.busy}
                        className={`py-2 rounded-xl text-xs font-extrabold transition ${!isRegister ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                    >
                        🔑 Entrar
                    </button>
                    <button
                        type="button"
                        onClick={() => setAuthTab('register')}
                        disabled={accountState.busy}
                        className={`py-2 rounded-xl text-xs font-extrabold transition ${isRegister ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
                    >
                        ✨ Criar Conta
                    </button>
                </div>

                {accountState.error && (
                    <div
                        role="alert"
                        className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs font-semibold text-left"
                    >
                        ⚠️ {accountState.error}
                    </div>
                )}

                <form id="auth-form" onSubmit={handleSubmit} className="space-y-3.5">
                    <div>
                        <label
                            htmlFor="auth-nickname"
                            className="block text-xs font-bold text-slate-300 mb-1"
                        >
                            Nickname
                        </label>
                        <input
                            id="auth-nickname"
                            type="text"
                            required
                            minLength={3}
                            maxLength={20}
                            autoComplete="username"
                            placeholder="Ex.: MestrePedra99"
                            value={nickname}
                            onChange={e => setNickname(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700 focus:border-purple-400 focus:outline-none text-sm text-white placeholder-slate-500"
                        />
                        <p className="text-[10px] text-slate-400 mt-1">
                            3 a 20 caracteres (letras, números, _, . ou -)
                        </p>
                    </div>

                    <div>
                        <label
                            htmlFor="auth-password"
                            className="block text-xs font-bold text-slate-300 mb-1"
                        >
                            Senha
                        </label>
                        <input
                            id="auth-password"
                            type="password"
                            required
                            minLength={6}
                            autoComplete={
                                isRegister ? 'new-password' : 'current-password'
                            }
                            placeholder="Mínimo 6 caracteres"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700 focus:border-purple-400 focus:outline-none text-sm text-white placeholder-slate-500"
                        />
                        {!isRegister && showTransferHint && (
                            <button
                                id="login-transfer-protocol-btn"
                                type="button"
                                onClick={() => setTransferRecoveryMode('login')}
                                className="mt-1.5 inline-block text-xs text-slate-400 hover:text-purple-300 underline bg-transparent border-0 p-0 cursor-pointer"
                            >
                                inserir protocolo de transferência
                            </button>
                        )}
                    </div>

                    {isRegister && (
                        <div>
                            <label
                                htmlFor="auth-password-confirm"
                                className="block text-xs font-bold text-slate-300 mb-1"
                            >
                                Confirmar Senha
                            </label>
                            <input
                                id="auth-password-confirm"
                                type="password"
                                required
                                minLength={6}
                                autoComplete="new-password"
                                placeholder="Repita sua senha"
                                value={confirmPassword}
                                onChange={e => setConfirmPassword(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-700 focus:border-purple-400 focus:outline-none text-sm text-white placeholder-slate-500"
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={accountState.busy}
                        className="btn-arcade w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-rose-600 text-white font-extrabold text-sm shadow-xl glow-purple mt-2"
                    >
                        {accountState.busy
                            ? isRegister
                                ? 'Criando conta...'
                                : 'Entrando...'
                            : isRegister
                              ? '✨ Criar Conta e Jogar'
                              : '⚔️ Entrar na Torre'}
                    </button>
                </form>

                <p className="text-[11px] text-slate-400 text-center mt-4 leading-relaxed">
                    Seu progresso fica salvo automaticamente na nuvem com seu nickname e senha.
                </p>
            </div>
        </div>
    );
}
