
/* =====================================================
   FREEDOX - THE SPIDER ESCAPE
   ADVANCED MAZE GENERATOR
   Algorithm: Randomized DFS + Stack Backtracking
===================================================== */

const Maze = {

    rows: 15,
    cols: 21,
    grid: [],

    // Difficulty configurations for future levels
    difficulties: {
        easy: {
            rows: 9,
            cols: 13
        },

        medium: {
            rows: 15,
            cols: 21
        },

        hard: {
            rows: 19,
            cols: 27
        }
    },

    currentDifficulty: "medium",

    // Set maze difficulty
    setDifficulty(level) {

        if (!this.difficulties[level]) {
            console.warn("Invalid difficulty. Using medium.");
            level = "medium";
        }

        this.currentDifficulty = level;

        this.rows = this.difficulties[level].rows;
        this.cols = this.difficulties[level].cols;
    },

    // Generate maze
    generate() {

        this.grid = [];

        // Create all maze cells
        for (let r = 0; r < this.rows; r++) {

            const row = [];

            for (let c = 0; c < this.cols; c++) {

                row.push({
                    visited: false,

                    walls: {
                        top: true,
                        right: true,
                        bottom: true,
                        left: true
                    }
                });

            }

            this.grid.push(row);
        }

        // DFS Stack
        const stack = [];

        const start = {
            r: 0,
            c: 0
        };

        this.grid[start.r][start.c].visited = true;

        stack.push(start);

        // Randomized Depth First Search
        while (stack.length > 0) {

            const current = stack[stack.length - 1];

            const neighbors = this.getUnvisitedNeighbors(
                current.r,
                current.c
            );

            if (neighbors.length > 0) {

                // Select random unvisited neighbor
                const randomIndex = Math.floor(
                    Math.random() * neighbors.length
                );

                const next = neighbors[randomIndex];

                // Remove walls between cells
                this.removeWall(current, next);

                // Mark visited
                this.grid[next.r][next.c].visited = true;

                // Push next cell into Stack
                stack.push({
                    r: next.r,
                    c: next.c
                });

            } else {

                // Backtracking
                stack.pop();

            }
        }

        return this.grid;
    },

    // Find unvisited neighboring cells
    getUnvisitedNeighbors(r, c) {

        const directions = [

            {
                r: -1,
                c: 0,
                wall: "top",
                opposite: "bottom"
            },

            {
                r: 0,
                c: 1,
                wall: "right",
                opposite: "left"
            },

            {
                r: 1,
                c: 0,
                wall: "bottom",
                opposite: "top"
            },

            {
                r: 0,
                c: -1,
                wall: "left",
                opposite: "right"
            }

        ];

        const neighbors = [];

        for (const dir of directions) {

            const nr = r + dir.r;
            const nc = c + dir.c;

            // Boundary and visited check
            if (
                nr >= 0 &&
                nr < this.rows &&
                nc >= 0 &&
                nc < this.cols &&
                !this.grid[nr][nc].visited
            ) {

                neighbors.push({
                    r: nr,
                    c: nc,
                    wall: dir.wall,
                    opposite: dir.opposite
                });

            }
        }

        return neighbors;
    },

    // Remove walls between adjacent cells
    removeWall(current, next) {

        const currentCell =
            this.grid[current.r][current.c];

        const nextCell =
            this.grid[next.r][next.c];

        const direction = this.getDirection(
            current,
            next
        );

        currentCell.walls[direction.wall] = false;

        nextCell.walls[direction.opposite] = false;
    },

    // Detect direction
    getDirection(current, next) {

        if (next.r < current.r) {

            return {
                wall: "top",
                opposite: "bottom"
            };

        }

        if (next.r > current.r) {

            return {
                wall: "bottom",
                opposite: "top"
            };

        }

        if (next.c > current.c) {

            return {
                wall: "right",
                opposite: "left"
            };

        }

        return {
            wall: "left",
            opposite: "right"
        };
    },

    // Check wall
    isWall(r, c, direction) {

        if (
            !this.grid[r] ||
            !this.grid[r][c] ||
            !this.grid[r][c].walls
        ) {
            return true;
        }

        return this.grid[r][c].walls[direction];
    },

    // Check valid cell
    isValidCell(r, c) {

        return (
            r >= 0 &&
            r < this.rows &&
            c >= 0 &&
            c < this.cols
        );
    }

};
