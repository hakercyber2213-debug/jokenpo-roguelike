'use client';

import { setAudioPopoverOpen } from '@/systems/store';

interface AudioButtonProps {
    muted: boolean;
    audioOpen: boolean;
}

export default function AudioButton({ muted, audioOpen }: AudioButtonProps) {
    return (
        <button
            type="button"
            onClick={e => {
                e.stopPropagation();
                setAudioPopoverOpen(!audioOpen);
            }}
            title="Áudio"
            className="audio-icon-btn px-2.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-sm"
        >
            {muted ? '🔇' : '🔊'}
        </button>
    );
}
