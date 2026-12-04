import { ref, watch } from "vue";

/**
 * 《命运2》风格 Web Audio API 科技拟物合成器音效
 * 零外部音频依赖，通过低通滤波与包络塑形还原清脆克制的 UI 声效
 */
const SOUND_PRESETS = {
    hover: { type: "triangle", from: 1380, to: 1120, duration: 0.028, gain: 0.026, filter: 2600 },
    page: { type: "sine", from: 220, to: 390, duration: 0.14, gain: 0.04, filter: 1400 },
    equip: { type: "triangle", from: 260, to: 620, duration: 0.19, gain: 0.055, filter: 1900 },
    select: { type: "sine", from: 480, to: 680, duration: 0.09, gain: 0.036, filter: 2200 },
    lock: { type: "square", from: 240, to: 130, duration: 0.11, gain: 0.022, filter: 900 },
    inspect: { type: "sine", from: 540, to: 360, duration: 0.18, gain: 0.04, filter: 1500 },
    exotic: { type: "triangle", from: 190, to: 520, duration: 0.42, gain: 0.052, filter: 1350, harmonic: 1.5 },
    complete: { type: "sine", from: 440, to: 880, duration: 0.24, gain: 0.048, filter: 2600 },
    deny: { type: "sawtooth", from: 165, to: 98, duration: 0.2, gain: 0.028, filter: 650 },
};

export function useDestinyAudio(initialMuted = false) {
    const muted = ref(Boolean(initialMuted));
    let ctx = null;
    let chargeVoice = null;

    function ensureContext() {
        if (muted.value || typeof window === "undefined") {
            return null;
        }
        if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) {
                return null;
            }
            try {
                ctx = new AudioCtx();
            } catch {
                return null;
            }
        }
        if (ctx.state === "suspended") {
            ctx.resume().catch(() => {});
        }
        return ctx;
    }

    function play(name) {
        const key = String(name || "").toLowerCase();
        if (key === "charge") {
            startCharge();
            return;
        }
        const preset = SOUND_PRESETS[key];
        if (!preset || muted.value) {
            return;
        }
        const audio = ensureContext();
        if (!audio) {
            return;
        }

        try {
            const now = audio.currentTime;
            const end = now + preset.duration;

            const filter = audio.createBiquadFilter();
            filter.type = "lowpass";
            filter.frequency.setValueAtTime(preset.filter || 2000, now);

            const gainNode = audio.createGain();
            gainNode.gain.setValueAtTime(0.0001, now);
            gainNode.gain.exponentialRampToValueAtTime(preset.gain, now + Math.min(0.014, preset.duration * 0.25));
            gainNode.gain.exponentialRampToValueAtTime(0.0001, end);

            const osc = audio.createOscillator();
            osc.type = preset.type;
            osc.frequency.setValueAtTime(preset.from, now);
            if (preset.to !== preset.from) {
                osc.frequency.exponentialRampToValueAtTime(Math.max(20, preset.to), end);
            }

            osc.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(audio.destination);

            osc.start(now);
            osc.stop(end + 0.02);

            // 异域装备/分支职业检视叠加五度泛音共鸣
            if (preset.harmonic) {
                const overtone = audio.createOscillator();
                const overtoneGain = audio.createGain();
                overtone.type = "sine";
                overtone.frequency.setValueAtTime(preset.from * preset.harmonic, now);
                overtone.frequency.exponentialRampToValueAtTime(preset.to * preset.harmonic, end);
                overtoneGain.gain.setValueAtTime(0.0001, now);
                overtoneGain.gain.exponentialRampToValueAtTime(preset.gain * 0.45, now + 0.04);
                overtoneGain.gain.exponentialRampToValueAtTime(0.0001, end);
                overtone.connect(filter);
                overtone.start(now);
                overtone.stop(end + 0.02);
            }
        } catch {
            // 忽略浏览器音频自动播放限制或设备不可用异常
        }
    }

    function stopCharge() {
        if (!chargeVoice) {
            return;
        }
        const { osc, gainNode, audio } = chargeVoice;
        chargeVoice = null;
        try {
            const now = audio.currentTime;
            gainNode.gain.cancelScheduledValues(now);
            gainNode.gain.setValueAtTime(Math.max(0.0001, gainNode.gain.value || 0.01), now);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
            osc.stop(now + 0.08);
        } catch {
            // 忽略已停止节点错误
        }
    }

    function startCharge(durationSec = 1.05) {
        if (muted.value) {
            stopCharge();
            return;
        }
        const audio = ensureContext();
        if (!audio) {
            return;
        }
        stopCharge();

        try {
            const now = audio.currentTime;
            const osc = audio.createOscillator();
            const filter = audio.createBiquadFilter();
            const gainNode = audio.createGain();

            osc.type = "triangle";
            osc.frequency.setValueAtTime(140, now);
            osc.frequency.linearRampToValueAtTime(480, now + durationSec);

            filter.type = "lowpass";
            filter.frequency.setValueAtTime(700, now);
            filter.frequency.linearRampToValueAtTime(2200, now + durationSec);

            gainNode.gain.setValueAtTime(0.0001, now);
            gainNode.gain.exponentialRampToValueAtTime(0.042, now + 0.14);

            osc.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(audio.destination);
            osc.start(now);

            chargeVoice = { osc, gainNode, audio };
        } catch {
            // 忽略异常
        }
    }

    watch(muted, (isMuted) => {
        if (isMuted) {
            stopCharge();
        }
    });

    return {
        muted,
        play,
        startCharge,
        stopCharge,
        toggleMute() {
            muted.value = !muted.value;
            if (!muted.value) {
                play("select");
            }
        },
    };
}
