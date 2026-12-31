import { SoundFX } from './sound-fx';

interface ThemeDef {
    label: string;
    bpm: number;
    leadType: OscillatorType;
    bassType: OscillatorType;
    lead: number[];
    bass: number[];
}

export const MusicEngine = {
    currentTheme: 'menu' as string,
    timer: null as ReturnType<typeof setInterval> | null,
    step: 0,
    musicVol: 0.35,
    unlocked: false,

    themes: {
        menu: {
            label: 'Menu da Torre',
            bpm: 108,
            leadType: 'triangle',
            bassType: 'sine',
            lead: [62, 0, 65, 69, 72, 0, 69, 65, 60, 0, 64, 67, 71, 0, 67, 64],
            bass: [50, 0, 0, 0, 48, 0, 0, 0, 45, 0, 0, 0, 47, 0, 48, 0]
        },
        merchant: {
            label: 'Bazar do Comerciante',
            bpm: 118,
            leadType: 'sine',
            bassType: 'triangle',
            lead: [64, 67, 68, 71, 68, 67, 64, 0, 62, 64, 67, 64, 62, 59, 64, 0],
            bass: [40, 0, 47, 0, 40, 0, 47, 0, 38, 0, 45, 0, 43, 0, 40, 0]
        },
        goblin: {
            label: 'Goblin Indeciso',
            bpm: 138,
            leadType: 'square',
            bassType: 'triangle',
            lead: [67, 70, 67, 0, 74, 73, 70, 0, 67, 70, 74, 77, 74, 70, 67, 0],
            bass: [43, 0, 50, 0, 46, 0, 50, 0, 43, 0, 46, 0, 48, 46, 43, 0]
        },
        golem: {
            label: 'Golem de Basalto',
            bpm: 88,
            leadType: 'sawtooth',
            bassType: 'triangle',
            lead: [48, 0, 48, 51, 46, 0, 43, 0, 48, 0, 55, 51, 46, 45, 43, 0],
            bass: [36, 36, 0, 36, 34, 34, 0, 31, 36, 36, 0, 39, 34, 0, 31, 0]
        },
        shadow: {
            label: 'Sombra Sussurrante',
            bpm: 126,
            leadType: 'sine',
            bassType: 'sawtooth',
            lead: [62, 66, 69, 74, 74, 69, 66, 62, 63, 67, 70, 75, 75, 70, 67, 63],
            bass: [50, 0, 54, 0, 50, 0, 45, 0, 51, 0, 55, 0, 51, 0, 46, 0]
        },
        queen: {
            label: 'Rainha Escarlate',
            bpm: 152,
            leadType: 'square',
            bassType: 'sawtooth',
            lead: [64, 64, 71, 69, 67, 64, 67, 71, 72, 71, 69, 67, 66, 67, 69, 71],
            bass: [40, 40, 47, 40, 43, 43, 47, 43, 48, 48, 47, 45, 42, 42, 47, 47]
        },
        illusionist: {
            label: 'Mago das Ilusões',
            bpm: 134,
            leadType: 'triangle',
            bassType: 'sawtooth',
            lead: [69, 72, 76, 72, 68, 71, 76, 71, 67, 71, 74, 71, 65, 69, 72, 69],
            bass: [45, 0, 0, 45, 44, 0, 0, 44, 43, 0, 0, 43, 41, 0, 40, 0]
        },
        cronos: {
            label: 'Cronos — Arquiteto do Destino',
            bpm: 142,
            leadType: 'sawtooth',
            bassType: 'square',
            lead: [62, 65, 69, 74, 73, 69, 70, 69, 62, 65, 69, 77, 76, 74, 73, 69],
            bass: [38, 38, 45, 38, 41, 41, 45, 41, 38, 38, 46, 38, 45, 43, 41, 40]
        },
        cronos_fury: {
            label: 'Cronos — MODO FÚRIA!',
            bpm: 170,
            leadType: 'square',
            bassType: 'sawtooth',
            lead: [74, 77, 81, 77, 76, 74, 73, 76, 74, 77, 82, 81, 79, 77, 76, 73],
            bass: [38, 50, 38, 50, 41, 53, 40, 52, 38, 50, 46, 58, 45, 57, 40, 52]
        }
    } as Record<string, ThemeDef>,

    midiToFreq(midi: number) {
        return 440 * Math.pow(2, (midi - 69) / 12);
    },

    getCurrentTrackLabel() {
        const theme = this.themes[this.currentTheme] || this.themes.menu;
        return `♪ Tema: ${theme.label}`;
    },

    unlockAndStart() {
        if (typeof window === 'undefined') return;
        if (!this.unlocked) {
            this.unlocked = true;
            SoundFX.init();
            if (this.currentTheme && !this.timer) this.startLoop();
        } else if (SoundFX.ctx && SoundFX.ctx.state === 'suspended') {
            SoundFX.ctx.resume();
        }
    },

    setTheme(themeId: string) {
        const nextId = this.themes[themeId] ? themeId : 'menu';
        if (this.currentTheme === nextId && this.timer) return;
        this.currentTheme = nextId;
        this.step = 0;
        if (this.unlocked) this.startLoop();
    },

    stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    },

    startLoop() {
        if (typeof window === 'undefined') return;
        this.stop();
        const theme = this.themes[this.currentTheme];
        if (!theme) return;
        const stepMs = (60 / theme.bpm / 2) * 1000;
        this.timer = setInterval(() => {
            if (SoundFX.muted || this.musicVol <= 0.01) return;
            if (!SoundFX.ctx || SoundFX.ctx.state !== 'running') return;
            const idx = this.step % theme.lead.length;
            const leadNote = theme.lead[idx];
            const bassNote = theme.bass[idx];
            const dur = (stepMs / 1000) * 0.88;
            if (leadNote > 0) {
                this.playMusicNote(this.midiToFreq(leadNote), theme.leadType, dur, 0.085);
            }
            if (bassNote > 0) {
                this.playMusicNote(
                    this.midiToFreq(bassNote),
                    theme.bassType,
                    dur * 1.15,
                    0.11
                );
            }
            this.step++;
        }, stepMs);
    },

    playMusicNote(freq: number, type: OscillatorType, duration: number, baseVol: number) {
        try {
            const ctx = SoundFX.ctx;
            if (!ctx) return;
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const filter = ctx.createBiquadFilter();
            const gain = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(
                type === 'sawtooth' || type === 'square' ? 1400 : 3200,
                now
            );
            const vol = Math.max(0.001, baseVol * this.musicVol);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(vol, now + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + duration + 0.03);
        } catch {}
    }
};
