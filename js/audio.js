
/* =====================================================
   FREEDOX - ADVANCED AUDIO ENGINE
   Background Music + Game Sound Effects
   Technology: Web Audio API
===================================================== */

const AudioManager = {

    context: null,
    masterGain: null,
    musicGain: null,
    sfxGain: null,

    enabled: true,
    musicEnabled: true,

    musicTimer: null,
    musicStep: 0,

    // Initialize audio after user interaction
    init() {

        if (!this.context) {

            const AudioContextClass =
                window.AudioContext || window.webkitAudioContext;

            if (!AudioContextClass) {
                console.warn("Web Audio API is not supported.");
                return;
            }

            this.context = new AudioContextClass();

            this.masterGain = this.context.createGain();
            this.musicGain = this.context.createGain();
            this.sfxGain = this.context.createGain();

            this.musicGain.connect(this.masterGain);
            this.sfxGain.connect(this.masterGain);

            this.masterGain.connect(this.context.destination);

            this.masterGain.gain.value = 0.7;
            this.musicGain.gain.value = 0.22;
            this.sfxGain.gain.value = 0.8;

        }

        if (this.context.state === "suspended") {
            this.context.resume();
        }

        this.enabled = true;

        this.startMusic();

    },

    // Generate a sound using oscillator
    playTone(
        frequency,
        duration = 0.15,
        type = "sine",
        volume = 0.3,
        delay = 0
    ) {

        if (
            !this.context ||
            !this.enabled ||
            !this.sfxGain
        ) {
            return;
        }

        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();

        const now = this.context.currentTime + delay;

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(
            frequency,
            now
        );

        gain.gain.setValueAtTime(0.001, now);

        gain.gain.exponentialRampToValueAtTime(
            Math.max(volume, 0.001),
            now + 0.02
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            now + duration
        );

        oscillator.connect(gain);
        gain.connect(this.sfxGain);

        oscillator.start(now);
        oscillator.stop(now + duration + 0.03);

    },

    // Background adventure music
    startMusic() {

        if (
            !this.context ||
            !this.enabled ||
            !this.musicEnabled ||
            this.musicTimer
        ) {
            return;
        }

        const melody = [
            220, 261.63, 329.63, 392,
            329.63, 261.63, 196, 293.66
        ];

        this.musicStep = 0;

        this.musicTimer = setInterval(() => {

            if (
                !this.context ||
                !this.enabled ||
                !this.musicEnabled
            ) {
                return;
            }

            const frequency =
                melody[this.musicStep % melody.length];

            this.playMusicNote(frequency);

            this.musicStep++;

        }, 450);

    },

    // Play one ambient music note
    playMusicNote(frequency) {

        if (
            !this.context ||
            !this.musicGain ||
            !this.enabled
        ) {
            return;
        }

        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();

        const now = this.context.currentTime;

        oscillator.type = "triangle";

        oscillator.frequency.setValueAtTime(
            frequency,
            now
        );

        gain.gain.setValueAtTime(0.001, now);

        gain.gain.linearRampToValueAtTime(
            0.12,
            now + 0.12
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            now + 0.8
        );

        oscillator.connect(gain);
        gain.connect(this.musicGain);

        oscillator.start(now);
        oscillator.stop(now + 0.85);

    },

    // Stop background music
    stopMusic() {

        if (this.musicTimer) {

            clearInterval(this.musicTimer);

            this.musicTimer = null;

        }

    },

    // Player movement
    move() {

        this.playTone(
            160,
            0.07,
            "triangle",
            0.12
        );

    },

    // Key collection
    collect() {

        this.playTone(
            523.25,
            0.12,
            "sine",
            0.3
        );

        this.playTone(
            659.25,
            0.15,
            "sine",
            0.3,
            0.1
        );

        this.playTone(
            783.99,
            0.2,
            "sine",
            0.3,
            0.2
        );

    },

    // Trap activated
    trap() {

        this.playTone(
            110,
            0.35,
            "sawtooth",
            0.35
        );

        this.playTone(
            75,
            0.45,
            "square",
            0.2,
            0.12
        );

    },

    // Victory sound
    victory() {

        const notes = [
            523.25,
            659.25,
            783.99,
            1046.50
        ];

        notes.forEach((note, index) => {

            this.playTone(
                note,
                0.35,
                "sine",
                0.3,
                index * 0.16
            );

        });

    },

    // Game over sound
    gameOver() {

        this.playTone(
            300,
            0.4,
            "sawtooth",
            0.3
        );

        this.playTone(
            220,
            0.5,
            "sawtooth",
            0.25,
            0.3
        );

        this.playTone(
            110,
            0.8,
            "triangle",
            0.3,
            0.7
        );

    },

    // Pause sound
    pause() {

        this.playTone(
            400,
            0.12,
            "sine",
            0.2
        );

    },

    // Sound ON/OFF
    toggle() {

        this.enabled = !this.enabled;

        if (!this.enabled) {

            this.stopMusic();

            if (this.masterGain && this.context) {
                this.masterGain.gain.setTargetAtTime(
                    0,
                    this.context.currentTime,
                    0.03
                );
            }

        } else {

            if (this.masterGain && this.context) {
                this.masterGain.gain.setTargetAtTime(
                    0.7,
                    this.context.currentTime,
                    0.03
                );
            }

            this.startMusic();

        }

        return this.enabled;

    },

    // Music ON/OFF
    toggleMusic() {

        this.musicEnabled = !this.musicEnabled;

        if (this.musicEnabled) {
            this.startMusic();
        } else {
            this.stopMusic();
        }

        return this.musicEnabled;

    },

    // Master volume
    setVolume(value) {

        if (!this.masterGain || !this.context) {
            return;
        }

        const volume = Math.max(
            0,
            Math.min(1, Number(value))
        );

        this.masterGain.gain.setTargetAtTime(
            volume,
            this.context.currentTime,
            0.05
        );

    },

    // Clean up audio
    destroy() {

        this.stopMusic();

        if (this.context) {
            this.context.close();
            this.context = null;
        }

    }

};
