type OscType = OscillatorType;

interface WebkitWindow extends Window {
    webkitAudioContext?: typeof AudioContext;
}

export const SoundFX = {
    ctx: null as AudioContext | null,
    muted: false,
    sfxVol: 0.6,

    init() {
        if (typeof window === 'undefined') return;
        try {
            if (!this.ctx) {
                const win = window as WebkitWindow;
                const AudioCtx = window.AudioContext || win.webkitAudioContext;
                if (AudioCtx) this.ctx = new AudioCtx();
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
        } catch {}
    },

    playTone(
        freq: number,
        type: OscType,
        duration: number,
        vol = 0.15,
        slideTo: number | null = null,
        delay = 0
    ) {
        if (typeof window === 'undefined' || this.muted || this.sfxVol <= 0.01) return;
        this.init();
        if (!this.ctx) return;
        try {
            const now = this.ctx.currentTime + delay;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const finalVol = Math.max(0.001, vol * this.sfxVol);

            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);
            if (slideTo) {
                osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
            }

            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(finalVol, now + 0.014);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + duration + 0.02);
        } catch {}
    },

    click() {
        this.playTone(540, 'triangle', 0.06, 0.14, 720);
    },
    talk() {
        this.playTone(620, 'sine', 0.07, 0.12, 780);
    },
    buy() {
        this.playTone(523.25, 'sine', 0.12, 0.18, null, 0);
        this.playTone(659.25, 'sine', 0.12, 0.18, null, 0.07);
        this.playTone(783.99, 'triangle', 0.22, 0.2, null, 0.14);
    },
    forge() {
        this.playTone(1480, 'triangle', 0.18, 0.24, 1320, 0);
        this.playTone(2217, 'sine', 0.26, 0.16, 1980, 0.01);
        this.playTone(320, 'sawtooth', 0.12, 0.2, 140, 0);
        this.playTone(1760, 'triangle', 0.28, 0.22, 1660, 0.14);
        this.playTone(2637, 'sine', 0.35, 0.15, 2400, 0.15);
    },
    chestOpen() {
        [523, 659, 784, 1046, 1318].forEach((f, i) =>
            this.playTone(f, 'triangle', 0.22, 0.2, f * 1.03, i * 0.07)
        );
    },
    coinGain() {
        this.playTone(987.77, 'sine', 0.08, 0.14, null, 0);
        this.playTone(1318.5, 'sine', 0.14, 0.15, null, 0.06);
    },
    coinLose() {
        this.playTone(320, 'triangle', 0.1, 0.12, 210, 0);
    },
    error() {
        this.playTone(180, 'sawtooth', 0.15, 0.14, 130);
    },
    win() {
        this.playTone(340, 'triangle', 0.12, 0.2, 520, 0);
        this.playTone(520, 'sine', 0.18, 0.18, 680, 0.07);
    },
    crit() {
        this.playTone(150, 'sawtooth', 0.22, 0.25, 60, 0);
        this.playTone(660, 'square', 0.15, 0.16, 1100, 0.04);
        this.playTone(880, 'triangle', 0.25, 0.18, 1320, 0.1);
    },
    lose() {
        this.playTone(220, 'sawtooth', 0.18, 0.2, 95, 0);
        this.playTone(140, 'square', 0.22, 0.16, 70, 0.06);
    },
    draw() {
        this.playTone(320, 'triangle', 0.1, 0.14, 290, 0);
        this.playTone(310, 'sine', 0.12, 0.14, 340, 0.06);
    },
    clashCut() {
        this.playTone(1200, 'sawtooth', 0.09, 0.14, 320, 0.2);
        this.playTone(900, 'triangle', 0.11, 0.14, 240, 0.28);
    },
    clashWrap() {
        this.playTone(260, 'sine', 0.26, 0.16, 620, 0.18);
        this.playTone(420, 'triangle', 0.22, 0.13, 180, 0.3);
    },
    clashCrush() {
        this.playTone(140, 'sawtooth', 0.24, 0.24, 48, 0.24);
        this.playTone(95, 'square', 0.2, 0.2, 42, 0.28);
    },
    clashRepel() {
        this.playTone(440, 'triangle', 0.14, 0.16, 760, 0.18);
        this.playTone(580, 'sine', 0.18, 0.16, 260, 0.28);
    },
    cardMagic() {
        [440, 587, 740, 988].forEach((f, i) =>
            this.playTone(f, 'sine', 0.18, 0.15, f * 1.04, i * 0.05)
        );
    },
    cardStrike() {
        this.playTone(980, 'sawtooth', 0.18, 0.2, 160, 0);
        this.playTone(180, 'square', 0.24, 0.22, 65, 0.08);
    },
    curse() {
        this.playTone(300, 'sawtooth', 0.32, 0.16, 110, 0);
        this.playTone(260, 'sine', 0.36, 0.16, 90, 0.1);
    },
    bossDefeat() {
        [440, 554.37, 659.25, 880].forEach((n, i) =>
            this.playTone(n, 'triangle', 0.25, 0.18, null, i * 0.1)
        );
    },
    victory() {
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) =>
            this.playTone(n, 'triangle', 0.35, 0.2, null, i * 0.12)
        );
    },
    gameOver() {
        [330, 293.66, 261.63, 196].forEach((n, i) =>
            this.playTone(n, 'sawtooth', 0.3, 0.15, null, i * 0.16)
        );
    }
};
