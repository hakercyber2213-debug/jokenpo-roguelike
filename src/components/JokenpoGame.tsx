'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { MusicEngine } from '@/audio/music-engine';
import AuthScreen from '@/components/AuthScreen';
import CombatScreen from '@/components/CombatScreen';
import GameModals from '@/components/GameModals';
import MainMenu from '@/components/MainMenu';
import {
    ChestScreen,
    DefeatScreen,
    MerchantScreen,
    VictoryScreen
} from '@/components/PostCombatScreens';
import {
    CharacterSelect,
    PermanentShop,
    StarterCardShop
} from '@/components/ShopScreens';
import { subscribeToAuthState } from '@/systems/account-service';
import { handlePlayerMove } from '@/systems/combat-system';
import {
    applyAuthenticatedProfile,
    applySignedOutState
} from '@/systems/progression-system';
import {
    gameStore,
    getGameSnapshot,
    setAccountActionModal,
    setAccountDrawerOpen,
    setActiveEffectsModalOpen,
    setAudioPopoverOpen,
    setBattleHistoryModalOpen,
    setBlacksmithModalOpen,
    setDeckModalOpen,
    setMerchantSellModalOpen,
    setRankingModalOpen,
    setRelicsModalOpen,
    setResetAccountModalOpen,
    setSkillInfoModalOpen,
    setTalkModalOpen,
    setTransferCodeModalOpen,
    setTransferRecoveryMode,
    subscribeGameStore
} from '@/systems/store';

export default function JokenpoGame() {
    const state = useSyncExternalStore(
        subscribeGameStore,
        getGameSnapshot,
        getGameSnapshot
    );

    const screen =
        !state.accountState.loggedIn && state.currentScreen !== 'auth'
            ? 'auth'
            : state.currentScreen;

    useEffect(() => {
        const unsubAuth = subscribeToAuthState(
            () => applySignedOutState(''),
            profile => applyAuthenticatedProfile(profile),
            msg => applySignedOutState(msg)
        );
        return () => {
            unsubAuth();
        };
    }, []);

    useEffect(() => {
        if (screen === 'menu') {
            document.body.classList.add('menu-no-scroll');
            window.scrollTo({ top: 0 });
        } else {
            document.body.classList.remove('menu-no-scroll');
        }
        return () => {
            document.body.classList.remove('menu-no-scroll');
        };
    }, [screen]);

    useEffect(() => {
        const unlock = () => {
            MusicEngine.unlockAndStart();
        };
        const closeAudioOnOutside = () => {
            if (gameStore.audioOpen) setAudioPopoverOpen(false);
        };
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (gameStore.mandatoryPasswordReset) return;
                if (gameStore.transferRecoveryMode) setTransferRecoveryMode(null);
                else if (gameStore.transferCodeModalOpen)
                    setTransferCodeModalOpen(false);
                else if (gameStore.resetAccountOpen)
                    setResetAccountModalOpen(false);
                else if (gameStore.accountModal) setAccountActionModal(null);
                else if (gameStore.drawerOpen) setAccountDrawerOpen(false);
                else if (gameStore.rankingOpen) setRankingModalOpen(false);
                else if (gameStore.deckOpen) setDeckModalOpen(false);
                else if (gameStore.relicsOpen) setRelicsModalOpen(false);
                else if (gameStore.talkOpen) setTalkModalOpen(false);
                else if (gameStore.skillInfoOpen) setSkillInfoModalOpen(false);
                else if (gameStore.battleHistoryOpen)
                    setBattleHistoryModalOpen(false);
                else if (gameStore.activeEffectsOpen)
                    setActiveEffectsModalOpen(false);
                else if (gameStore.blacksmithOpen) setBlacksmithModalOpen(false);
                else if (gameStore.merchantSellOpen)
                    setMerchantSellModalOpen(false);
                else if (gameStore.audioOpen) setAudioPopoverOpen(false);
                return;
            }

            if (gameStore.currentScreen !== 'combat') return;
            if (!gameStore.runState || gameStore.runState.isAnimating) return;
            const anyModalOpen =
                gameStore.deckOpen ||
                gameStore.relicsOpen ||
                gameStore.talkOpen ||
                gameStore.skillInfoOpen ||
                gameStore.battleHistoryOpen ||
                gameStore.activeEffectsOpen ||
                gameStore.rankingOpen ||
                gameStore.blacksmithOpen ||
                gameStore.merchantSellOpen ||
                gameStore.discardCardOpen ||
                gameStore.discardRelicOpen ||
                Boolean(gameStore.pieceChoice) ||
                Boolean(gameStore.confirmModal) ||
                gameStore.drawerOpen ||
                Boolean(gameStore.accountModal) ||
                gameStore.transferCodeModalOpen ||
                Boolean(gameStore.transferRecoveryMode) ||
                Boolean(gameStore.mandatoryPasswordReset) ||
                gameStore.resetAccountOpen;
            if (anyModalOpen) return;

            if (e.key === '1') handlePlayerMove('rock');
            else if (e.key === '2') handlePlayerMove('paper');
            else if (e.key === '3') handlePlayerMove('scissors');
        };

        window.addEventListener('pointerdown', unlock, { once: true });
        window.addEventListener('click', closeAudioOnOutside);
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('pointerdown', unlock);
            window.removeEventListener('click', closeAudioOnOutside);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    return (
        <>
            <main
                id="app-root"
                className={`w-full max-w-4xl mx-auto relative ${state.screenShake ? 'animate-shake' : ''}`}
            >
                {screen === 'auth' && (
                    <AuthScreen
                        accountState={state.accountState}
                        muted={state.saveData.muted}
                        audioOpen={state.audioOpen}
                    />
                )}
                {screen === 'menu' && (
                    <MainMenu
                        saveData={state.saveData}
                        audioOpen={state.audioOpen}
                    />
                )}
                {screen === 'select_char' && (
                    <CharacterSelect
                        saveData={state.saveData}
                        audioOpen={state.audioOpen}
                    />
                )}
                {screen === 'shop' && (
                    <PermanentShop
                        saveData={state.saveData}
                        audioOpen={state.audioOpen}
                    />
                )}
                {screen === 'card_shop' && (
                    <StarterCardShop
                        saveData={state.saveData}
                        audioOpen={state.audioOpen}
                    />
                )}
                {screen === 'combat' && state.runState && (
                    <CombatScreen
                        runState={state.runState}
                        saveData={state.saveData}
                        audioOpen={state.audioOpen}
                        floatingTexts={state.floatingTexts}
                    />
                )}
                {screen === 'chest' && state.runState && (
                    <ChestScreen runState={state.runState} />
                )}
                {screen === 'merchant' && state.runState && (
                    <MerchantScreen
                        runState={state.runState}
                        saveData={state.saveData}
                        audioOpen={state.audioOpen}
                    />
                )}
                {screen === 'defeat' && state.runState && (
                    <DefeatScreen
                        runState={state.runState}
                        saveData={state.saveData}
                    />
                )}
                {screen === 'victory' && state.runState && (
                    <VictoryScreen
                        runState={state.runState}
                        saveData={state.saveData}
                    />
                )}
            </main>
            <GameModals state={state} />
        </>
    );
}
