
/* =====================================================
   FREEDOX - PLAYER DATA STORAGE SYSTEM
   Technology: Browser LocalStorage
===================================================== */

const StorageManager = {

    storageKey: "FREEDOX_PLAYER_DATA",

    // Default player data
    defaultData: {
        highScore: 0,
        bestTime: null,
        totalGames: 0,
        totalWins: 0,
        totalMoves: 0,
        unlockedLevels: ["easy"],
        selectedDifficulty: "easy",
        soundEnabled: true,
        musicEnabled: true,
        volume: 0.7
    },

    // Get all player data
    getData() {

        try {

            const savedData = localStorage.getItem(
                this.storageKey
            );

            if (!savedData) {
                return { ...this.defaultData };
            }

            const parsedData = JSON.parse(savedData);

            return {
                ...this.defaultData,
                ...parsedData
            };

        } catch (error) {

            console.error(
                "Unable to load player data:",
                error
            );

            return { ...this.defaultData };

        }
    },

    // Save all player data
    saveData(data) {

        try {

            localStorage.setItem(
                this.storageKey,
                JSON.stringify(data)
            );

            return true;

        } catch (error) {

            console.error(
                "Unable to save player data:",
                error
            );

            return false;

        }
    },

    // Get high score
    getHighScore() {

        return this.getData().highScore;

    },

    // Save high score
    saveHighScore(score) {

        const data = this.getData();

        if (score > data.highScore) {

            data.highScore = score;

            this.saveData(data);

            return true;

        }

        return false;

    },

    // Get best completion time
    getBestTime() {

        return this.getData().bestTime;

    },

    // Save best completion time
    saveBestTime(seconds) {

        if (
            typeof seconds !== "number" ||
            !Number.isFinite(seconds) ||
            seconds < 0
        ) {
            return false;
        }

        const data = this.getData();

        if (
            data.bestTime === null ||
            seconds < data.bestTime
        ) {

            data.bestTime = seconds;

            this.saveData(data);

            return true;

        }

        return false;

    },

    // Increase total games
    addGamePlayed() {

        const data = this.getData();

        data.totalGames++;

        this.saveData(data);

    },

    // Increase victories
    addVictory() {

        const data = this.getData();

        data.totalWins++;

        this.saveData(data);

    },

    // Save total moves
    addMoves(moves) {

        const data = this.getData();

        data.totalMoves += Math.max(
            0,
            Number(moves) || 0
        );

        this.saveData(data);

    },

    // Unlock a new level
    unlockLevel(level) {

        const data = this.getData();

        if (!data.unlockedLevels.includes(level)) {

            data.unlockedLevels.push(level);

            this.saveData(data);

        }

    },

    // Get unlocked levels
    getUnlockedLevels() {

        return this.getData().unlockedLevels;

    },

    // Save selected difficulty
    setDifficulty(level) {

        const validLevels = [
            "easy",
            "medium",
            "hard"
        ];

        if (!validLevels.includes(level)) {
            return false;
        }

        const data = this.getData();

        data.selectedDifficulty = level;

        return this.saveData(data);

    },

    // Save sound preference
    setSoundEnabled(enabled) {

        const data = this.getData();

        data.soundEnabled = Boolean(enabled);

        this.saveData(data);

    },

    // Save music preference
    setMusicEnabled(enabled) {

        const data = this.getData();

        data.musicEnabled = Boolean(enabled);

        this.saveData(data);

    },

    // Save volume
    setVolume(volume) {

        const data = this.getData();

        data.volume = Math.max(
            0,
            Math.min(1, Number(volume) || 0)
        );

        this.saveData(data);

    },

    // Reset all player data
    resetHighScore() {

        localStorage.removeItem(this.storageKey);

        return true;

    },

    resetAllData() {

        localStorage.removeItem(this.storageKey);

        return true;

    }

};
