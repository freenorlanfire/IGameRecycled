(function () {
    'use strict';

    var root = document.querySelector('[data-arcade-game]');
    var canvas = document.getElementById('arcade-canvas');
    if (!root || !canvas) return;

    var ctx = canvas.getContext('2d');
    var mode = root.getAttribute('data-arcade-game');
    var W = 900;
    var H = 520;
    var scoreEl = document.querySelector('[data-score]');
    var timeEl = document.querySelector('[data-time]');
    var bestEl = document.querySelector('[data-best]');
    var overlay = document.querySelector('[data-game-overlay]');
    var overlayTitle = document.querySelector('[data-overlay-title]');
    var overlayCopy = document.querySelector('[data-overlay-copy]');
    var notice = document.querySelector('[data-game-notice]');
    var startButton = document.querySelector('[data-game-start]');
    var restartButton = document.querySelector('[data-game-restart]');
    var flagButton = document.querySelector('[data-flag-toggle]');
    var wordForm = document.querySelector('[data-word-form]');
    var wordAnswer = document.querySelector('[data-word-answer]');
    var wordSkip = document.querySelector('[data-word-skip]');
    var bestKey = 'igr-best-' + mode;
    var best = 0;
    var game = null;
    var lastFrame = 0;
    var pointerStart = null;
    var flagMode = false;
    var words = ['ARCADE', 'LASER', 'ORBIT', 'NEON', 'PIXEL', 'REACTOR', 'GALAXY', 'ROCKET', 'PADDLE', 'CIRCUIT', 'MATRIX', 'SCORE'];
    var colors = [
        { name: 'LIME', value: '#66ff58' },
        { name: 'CYAN', value: '#54eaff' },
        { name: 'AMBER', value: '#ffd45a' },
        { name: 'PINK', value: '#ff5da8' },
        { name: 'VIOLET', value: '#b67aff' },
        { name: 'WHITE', value: '#efffea' }
    ];

    try {
        best = Number(localStorage.getItem(bestKey)) || 0;
    } catch (error) {
        console.warn('Could not read the saved arcade record.', error);
    }

    function random(max) { return Math.floor(Math.random() * max); }
    function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
    function rect(x, y, w, h, color, radius) {
        ctx.fillStyle = color;
        if (radius && ctx.roundRect) {
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, radius);
            ctx.fill();
        } else {
            ctx.fillRect(x, y, w, h);
        }
    }
    function line(x1, y1, x2, y2, color, width) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = color;
        ctx.lineWidth = width || 2;
        ctx.stroke();
    }
    function text(value, x, y, size, color, align, weight) {
        ctx.fillStyle = color || '#f3f8f4';
        ctx.font = (weight || 700) + ' ' + size + 'px Arial, sans-serif';
        ctx.textAlign = align || 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(value), x, y);
    }
    function boardBackground() {
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#070c09';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(107,255,90,.055)';
        ctx.lineWidth = 1;
        for (var x = 0; x <= W; x += 36) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
        }
        for (var y = 0; y <= H; y += 36) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }
        var glow = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, 430);
        glow.addColorStop(0, 'rgba(33,91,41,.16)');
        glow.addColorStop(1, 'rgba(3,8,5,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);
    }
    function updateHud() {
        scoreEl.textContent = String(game ? Math.max(0, Math.floor(game.score)) : 0);
        timeEl.textContent = game && game.time !== null ? String(Math.max(0, Math.ceil(game.time))) : '--';
        bestEl.textContent = String(best);
    }
    function makeGame() {
        var base = { score: 0, time: null, elapsed: 0, over: false };
        if (mode === 'neon-breaker') {
            base.paddle = { x: 380, y: 465, w: 140, h: 14 };
            base.ball = { x: 450, y: 425, vx: 230, vy: -270, r: 9 };
            base.lives = 3;
            base.bricks = [];
            for (var row = 0; row < 5; row += 1) {
                for (var col = 0; col < 10; col += 1) base.bricks.push({ x: 150 + col * 61, y: 70 + row * 31, w: 52, h: 19, alive: true });
            }
        } else if (mode === 'orbit-runner') {
            base.time = 0;
            base.distance = 0;
            base.player = { x: 145, y: 405, vy: 0, grounded: true };
            base.obstacles = [];
            base.orbs = [];
            base.spawn = .4;
            base.speed = 360;
        } else if (mode === 'neon-merge-2048') {
            base.grid = Array.from({ length: 4 }, function () { return [0, 0, 0, 0]; });
            addTile(base.grid); addTile(base.grid);
        } else if (mode === 'memory-matrix') {
            base.time = 60;
            base.cards = ['◆', '◆', '●', '●', '▲', '▲', '✦', '✦', '⬟', '⬟', '✚', '✚', '◈', '◈', '✿', '✿'].sort(function () { return Math.random() - .5; });
            base.open = [];
            base.matched = [];
            base.lock = false;
            base.pairs = 0;
        } else if (mode === 'reflex-reactor') {
            base.time = null;
            base.phase = 'waiting';
            base.round = 1;
            base.rounds = [];
            base.wait = .8 + Math.random() * 2.2;
            base.signalAt = 0;
        } else if (mode === 'neon-mines') {
            base.time = null;
            base.size = 8;
            base.mineCount = 10;
            base.grid = Array.from({ length: 64 }, function () { return { mine: false, number: 0, open: false, flag: false }; });
            base.generated = false;
            base.cleared = 0;
        } else if (mode === 'word-forge') {
            base.time = 60;
            base.word = '';
            base.scrambled = '';
            base.typed = '';
            nextWord(base);
        } else if (mode === 'color-dash') {
            base.time = 30;
            base.target = random(colors.length);
            base.rounds = 0;
        } else if (mode === 'stack-circuit') {
            base.time = null;
            base.blocks = [{ x: 235, y: 444, w: 430, h: 28 }];
            base.current = { x: 235, y: 405, w: 430, h: 28, dir: 1 };
        } else if (mode === 'laser-logic') {
            base.time = null;
            base.mirrors = { '2,4': '\\', '2,0': '/' };
            base.moves = 0;
        }
        return base;
    }
    function addTile(grid) {
        var empty = [];
        for (var r = 0; r < 4; r += 1) for (var c = 0; c < 4; c += 1) if (!grid[r][c]) empty.push([r, c]);
        if (!empty.length) return;
        var cell = empty[random(empty.length)];
        grid[cell[0]][cell[1]] = Math.random() < .9 ? 2 : 4;
    }
    function nextWord(g) {
        g.word = words[random(words.length)];
        g.scrambled = g.word.split('').sort(function () { return Math.random() - .5; }).join('');
        if (g.scrambled === g.word) g.scrambled = g.word.slice(1) + g.word[0];
        g.typed = '';
    }
    function submitWord() {
        if (!game || game.over || mode !== 'word-forge') return;
        if (game.typed === game.word) {
            game.score += game.word.length * 10;
            notice.textContent = 'Correct — next word!';
            nextWord(game);
            if (wordAnswer) wordAnswer.value = '';
            updateHud();
        } else {
            notice.textContent = 'Not quite — rearrange the letters and try again.';
            game.typed = '';
            if (wordAnswer) wordAnswer.value = '';
        }
    }
    function start() {
        game = makeGame();
        flagMode = false;
        if (flagButton) flagButton.setAttribute('aria-pressed', 'false');
        overlay.hidden = true;
        notice.textContent = '';
        canvas.focus();
        updateHud();
    }
    function finish(message, title) {
        if (!game || game.over) return;
        game.over = true;
        var score = Math.max(0, Math.floor(game.score));
        if (score > best) {
            best = score;
            try {
                localStorage.setItem(bestKey, String(best));
            } catch (error) {
                console.warn('Could not save the arcade record.', error);
            }
        }
        overlayTitle.textContent = title || 'Run complete';
        overlayCopy.textContent = message + ' Your score: ' + score + '. Best: ' + best + '.';
        startButton.innerHTML = 'Play again <span aria-hidden="true">↗</span>';
        overlay.hidden = false;
        updateHud();
    }
    function point(event) {
        var box = canvas.getBoundingClientRect();
        return { x: (event.clientX - box.left) * W / box.width, y: (event.clientY - box.top) * H / box.height };
    }
    function jump() {
        if (game && game.player && game.player.grounded) {
            game.player.vy = -690;
            game.player.grounded = false;
        }
    }
    function moveMerge(direction) {
        var grid = game.grid;
        var moved = false;
        for (var i = 0; i < 4; i += 1) {
            var lineValues = [];
            for (var j = 0; j < 4; j += 1) {
                var r = direction === 'up' ? j : direction === 'down' ? 3 - j : i;
                var c = direction === 'left' ? j : direction === 'right' ? 3 - j : i;
                lineValues.push(grid[r][c]);
            }
            var compact = lineValues.filter(Boolean);
            for (var k = 0; k < compact.length - 1; k += 1) {
                if (compact[k] === compact[k + 1]) {
                    compact[k] *= 2;
                    game.score += compact[k];
                    compact.splice(k + 1, 1);
                }
            }
            while (compact.length < 4) compact.push(0);
            for (var n = 0; n < 4; n += 1) {
                var rr = direction === 'up' ? n : direction === 'down' ? 3 - n : i;
                var cc = direction === 'left' ? n : direction === 'right' ? 3 - n : i;
                if (grid[rr][cc] !== compact[n]) moved = true;
                grid[rr][cc] = compact[n];
            }
        }
        if (moved) {
            addTile(grid);
            updateHud();
            if (!canMerge()) finish('No more moves on the board.', 'Grid locked');
        }
    }
    function canMerge() {
        var grid = game.grid;
        for (var r = 0; r < 4; r += 1) for (var c = 0; c < 4; c += 1) {
            if (!grid[r][c]) return true;
            if (r < 3 && grid[r][c] === grid[r + 1][c]) return true;
            if (c < 3 && grid[r][c] === grid[r][c + 1]) return true;
        }
        return false;
    }
    function generateMines(safeIndex) {
        var candidates = [];
        for (var i = 0; i < 64; i += 1) if (i !== safeIndex) candidates.push(i);
        for (var m = 0; m < game.mineCount; m += 1) {
            var pick = random(candidates.length);
            game.grid[candidates.splice(pick, 1)[0]].mine = true;
        }
        for (var idx = 0; idx < 64; idx += 1) {
            if (game.grid[idx].mine) continue;
            var row = Math.floor(idx / 8), col = idx % 8, count = 0;
            for (var dr = -1; dr <= 1; dr += 1) for (var dc = -1; dc <= 1; dc += 1) {
                var nr = row + dr, nc = col + dc;
                if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && game.grid[nr * 8 + nc].mine) count += 1;
            }
            game.grid[idx].number = count;
        }
        game.generated = true;
    }
    function revealMine(index) {
        if (!game || game.over) return;
        var cell = game.grid[index];
        if (!game.generated) generateMines(index);
        if (cell.open || cell.flag) return;
        cell.open = true;
        if (cell.mine) {
            game.grid.forEach(function (item) { if (item.mine) item.open = true; });
            finish('A mine was triggered. Mark the clues and try another board.', 'Board detonated');
            return;
        }
        game.cleared += 1;
        game.score = game.cleared * 10;
        if (cell.number === 0) {
            var row = Math.floor(index / 8), col = index % 8;
            for (var dr = -1; dr <= 1; dr += 1) for (var dc = -1; dc <= 1; dc += 1) {
                var nr = row + dr, nc = col + dc;
                if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) revealMine(nr * 8 + nc);
            }
        }
        if (game.cleared >= 54) finish('All safe cells are clear. You found the safe path.', 'Board cleared');
    }
    function handleDown(p) {
        if (!game || game.over) return;
        if (mode === 'neon-breaker') {
            game.paddle.x = clamp(p.x - game.paddle.w / 2, 28, W - game.paddle.w - 28);
        } else if (mode === 'orbit-runner') {
            jump();
        } else if (mode === 'memory-matrix') {
            var x0 = 188, y0 = 52, cw = 126, ch = 98, gap = 12;
            var col = Math.floor((p.x - x0) / (cw + gap)), row = Math.floor((p.y - y0) / (ch + gap));
            if (col >= 0 && col < 4 && row >= 0 && row < 4) {
                var index = row * 4 + col;
                var inCard = p.x < x0 + col * (cw + gap) + cw && p.y < y0 + row * (ch + gap) + ch;
                if (inCard && game.matched.indexOf(index) < 0 && game.open.indexOf(index) < 0 && !game.lock) {
                    game.open.push(index);
                    if (game.open.length === 2) {
                        game.lock = true;
                        if (game.cards[game.open[0]] === game.cards[game.open[1]]) {
                            game.matched.push(game.open[0], game.open[1]);
                            game.pairs += 1; game.score = game.pairs * 100; game.open = []; game.lock = false;
                            if (game.pairs === 8) finish('Every matching pair found.', 'Matrix solved');
                        } else {
                            window.setTimeout(function () { if (game && !game.over) { game.open = []; game.lock = false; } }, 700);
                        }
                    }
                }
            }
        } else if (mode === 'reflex-reactor') {
            if (game.phase === 'ready') {
                var reaction = Math.max(1, Math.round(performance.now() - game.signalAt));
                game.rounds.push(reaction);
                game.score = Math.max(0, game.score + Math.max(1, 1000 - reaction));
                if (game.round >= 5) {
                    var average = Math.round(game.rounds.reduce(function (a, b) { return a + b; }, 0) / game.rounds.length);
                    game.score = Math.max(1, 6000 - average);
                    finish('Your five-round average reaction time was ' + average + ' ms.', 'Reaction measured');
                } else {
                    game.round += 1;
                    game.phase = 'waiting'; game.wait = .8 + Math.random() * 2.2;
                }
            } else if (game.phase === 'waiting') {
                finish('Too soon. Wait for the reactor to turn green before you tap.', 'False start');
            }
        } else if (mode === 'neon-mines') {
            var cellSize = 47, left = 262, top = 72;
            var c = Math.floor((p.x - left) / cellSize), r = Math.floor((p.y - top) / cellSize);
            if (c >= 0 && c < 8 && r >= 0 && r < 8 && p.x < left + 8 * cellSize && p.y < top + 8 * cellSize) {
                var mineIndex = r * 8 + c;
                if (flagMode || p.flag) game.grid[mineIndex].flag = !game.grid[mineIndex].flag;
                else revealMine(mineIndex);
            }
        } else if (mode === 'color-dash') {
            var tileW = 126, tileH = 112, gapX = 16, gapY = 16, leftX = 238, topY = 174;
            var colorCol = Math.floor((p.x - leftX) / (tileW + gapX)), colorRow = Math.floor((p.y - topY) / (tileH + gapY));
            if (colorCol >= 0 && colorCol < 3 && colorRow >= 0 && colorRow < 2) {
                var tile = colorRow * 3 + colorCol;
                if (tile === game.target) { game.score += 10; game.rounds += 1; }
                else game.time = Math.max(0, game.time - 1.5);
                game.target = random(colors.length);
            }
        } else if (mode === 'stack-circuit') {
            dropStack();
        } else if (mode === 'laser-logic') {
            var size = 72, lx = 270, ly = 72;
            var lc = Math.floor((p.x - lx) / size), lr = Math.floor((p.y - ly) / size);
            var key = lc + ',' + lr;
            if ((key === '2,4' || key === '2,0') && p.x < lx + size * 5 && p.y < ly + size * 5) {
                game.mirrors[key] = game.mirrors[key] === '/' ? '\\' : '/';
                game.moves += 1;
                if (laserSolved()) finish('The beam found its receiver in ' + game.moves + ' mirror turns.', 'Circuit connected');
            }
        }
    }
    function dropStack() {
        var current = game.current, below = game.blocks[game.blocks.length - 1];
        var left = Math.max(current.x, below.x), right = Math.min(current.x + current.w, below.x + below.w);
        var overlap = right - left;
        if (overlap < 24) { finish('The platform missed the stack. Try to time the drop more carefully.', 'Stack collapsed'); return; }
        game.score += 1;
        game.blocks.push({ x: left, y: current.y, w: overlap, h: current.h });
        if (game.score >= 20) { finish('Twenty clean platforms in a row. Perfect placement.', 'Tower complete'); return; }
        game.current = { x: current.dir > 0 ? 20 : W - overlap - 20, y: current.y - 39, w: overlap, h: 28, dir: -current.dir };
    }
    function laserSolved() {
        var col = 0, row = 4, dx = 1, dy = 0, visited = {};
        for (var step = 0; step < 32; step += 1) {
            var key = col + ',' + row;
            if (visited[key + ':' + dx + ':' + dy]) return false;
            visited[key + ':' + dx + ':' + dy] = true;
            if (col === 4 && row === 0) return true;
            if (game.mirrors[key]) {
                var mirror = game.mirrors[key];
                var nextDx = mirror === '/' ? -dy : dy;
                var nextDy = mirror === '/' ? -dx : dx;
                dx = nextDx; dy = nextDy;
            }
            col += dx; row += dy;
            if (col < 0 || col > 4 || row < 0 || row > 4) return false;
        }
        return false;
    }
    function handleMove(p) {
        if (game && mode === 'neon-breaker' && !game.over) {
            game.paddle.x = clamp(p.x - game.paddle.w / 2, 28, W - game.paddle.w - 28);
        }
    }
    function update(dt, now) {
        if (!game || game.over) return;
        game.elapsed += dt;
        if (game.time !== null && mode !== 'orbit-runner') {
            game.time -= dt;
            if (game.time <= 0) {
                game.time = 0;
                if (mode === 'memory-matrix') finish('Time is up. Try to find all eight pairs in one minute.', 'Matrix timed out');
                else if (mode === 'word-forge') finish('Time is up. Words solved: ' + Math.floor(game.score / 10) + '.', 'Forge complete');
                else if (mode === 'color-dash') finish('You matched ' + game.rounds + ' colors before time ran out.', 'Dash complete');
            }
        }
        if (mode === 'neon-breaker') {
            var b = game.ball, p = game.paddle;
            b.x += b.vx * dt; b.y += b.vy * dt;
            if (b.x < b.r || b.x > W - b.r) b.vx *= -1;
            if (b.y < b.r) b.vy = Math.abs(b.vy);
            if (b.y + b.r >= p.y && b.y < p.y + p.h && b.x > p.x && b.x < p.x + p.w && b.vy > 0) {
                var offset = (b.x - (p.x + p.w / 2)) / (p.w / 2);
                b.vx = offset * 350; b.vy = -Math.max(230, Math.abs(b.vy));
            }
            for (var i = 0; i < game.bricks.length; i += 1) {
                var brick = game.bricks[i];
                if (brick.alive && b.x > brick.x && b.x < brick.x + brick.w && b.y > brick.y && b.y < brick.y + brick.h) {
                    brick.alive = false; b.vy *= -1; game.score += 10; break;
                }
            }
            if (b.y > H) {
                game.lives -= 1;
                if (game.lives <= 0) finish('The ball slipped past your paddle.', 'Game over');
                else { b.x = p.x + p.w / 2; b.y = p.y - 25; b.vx = 220; b.vy = -280; }
            }
            if (game.bricks.every(function (brick) { return !brick.alive; })) finish('Every block cleared. Excellent control.', 'Stage cleared');
        } else if (mode === 'orbit-runner') {
            game.time += dt;
            game.distance += dt * 10;
            game.score = Math.floor(game.distance);
            game.speed = Math.min(690, 360 + game.time * 4);
            game.player.vy += 1700 * dt;
            game.player.y += game.player.vy * dt;
            if (game.player.y >= 405) { game.player.y = 405; game.player.vy = 0; game.player.grounded = true; }
            game.spawn -= dt;
            if (game.spawn <= 0) {
                game.obstacles.push({ x: W + 30, w: 35 + random(20), h: 45 + random(40) });
                if (Math.random() > .35) game.orbs.push({ x: W + 130, y: 325 + random(65) });
                game.spawn = .9 + Math.random() * .7;
            }
            game.obstacles.forEach(function (ob) { ob.x -= game.speed * dt; });
            game.orbs.forEach(function (orb) { orb.x -= game.speed * dt; });
            game.obstacles = game.obstacles.filter(function (ob) { return ob.x > -80; });
            game.orbs = game.orbs.filter(function (orb) { return orb.x > -30; });
            game.obstacles.forEach(function (ob) {
                if (game.player.x + 25 > ob.x && game.player.x - 25 < ob.x + ob.w && game.player.y + 21 > 450 - ob.h) finish('You reached ' + Math.floor(game.time) + ' seconds before a collision.', 'Run ended');
            });
            game.orbs.forEach(function (orb) {
                if (!orb.taken && Math.hypot(game.player.x - orb.x, game.player.y - orb.y) < 35) { orb.taken = true; game.bonus = (game.bonus || 0) + 50; }
            });
            game.score = Math.floor(game.distance) + (game.bonus || 0);
        } else if (mode === 'memory-matrix' && game.time <= 0) {
            game.time = 0;
        } else if (mode === 'reflex-reactor') {
            if (game.phase === 'waiting') {
                game.wait -= dt;
                if (game.wait <= 0) { game.phase = 'ready'; game.signalAt = now; }
            }
        } else if (mode === 'word-forge' && game.time <= 0) {
            game.time = 0;
        } else if (mode === 'color-dash' && game.time <= 0) {
            game.time = 0;
        } else if (mode === 'stack-circuit') {
            game.current.x += game.current.dir * (260 + game.score * 12) * dt;
            if (game.current.x < 10) { game.current.x = 10; game.current.dir = 1; }
            if (game.current.x + game.current.w > W - 10) { game.current.x = W - 10 - game.current.w; game.current.dir = -1; }
        }
        updateHud();
    }
    function draw() {
        boardBackground();
        if (!game) {
            text('READY WHEN YOU ARE', 450, 260, 20, '#70ff5f', 'center', 800);
            return;
        }
        if (mode === 'neon-breaker') drawBreaker();
        else if (mode === 'orbit-runner') drawRunner();
        else if (mode === 'neon-merge-2048') drawMerge();
        else if (mode === 'memory-matrix') drawMemory();
        else if (mode === 'reflex-reactor') drawReflex();
        else if (mode === 'neon-mines') drawMines();
        else if (mode === 'word-forge') drawWord();
        else if (mode === 'color-dash') drawColors();
        else if (mode === 'stack-circuit') drawStack();
        else if (mode === 'laser-logic') drawLaser();
    }
    function drawBreaker() {
        game.bricks.forEach(function (b, i) {
            if (!b.alive) return;
            rect(b.x, b.y, b.w, b.h, ['#54ff52', '#43d978', '#62ffbd', '#8aff5c', '#33c88e'][Math.floor(i / 10)], 4);
        });
        rect(game.paddle.x, game.paddle.y, game.paddle.w, game.paddle.h, '#68ff58', 8);
        ctx.beginPath(); ctx.arc(game.ball.x, game.ball.y, game.ball.r, 0, Math.PI * 2); ctx.fillStyle = '#e9ffe8'; ctx.shadowColor = '#68ff58'; ctx.shadowBlur = 18; ctx.fill(); ctx.shadowBlur = 0;
        text('LIVES ' + game.lives, 780, 38, 13, '#94a39a', 'right');
    }
    function drawRunner() {
        line(0, 451, W, 451, '#63ff54', 2);
        game.obstacles.forEach(function (ob) { rect(ob.x, 450 - ob.h, ob.w, ob.h, '#183a23', 4); ctx.strokeStyle = '#6bff55'; ctx.strokeRect(ob.x, 450 - ob.h, ob.w, ob.h); });
        game.orbs.forEach(function (orb) { if (!orb.taken) { ctx.beginPath(); ctx.arc(orb.x, orb.y, 10, 0, Math.PI * 2); ctx.fillStyle = '#c9ff80'; ctx.shadowColor = '#67ff52'; ctx.shadowBlur = 18; ctx.fill(); ctx.shadowBlur = 0; } });
        rect(game.player.x - 20, game.player.y - 28, 40, 56, '#5dff54', 10);
        rect(game.player.x - 9, game.player.y - 20, 18, 8, '#102014', 3);
        text('DISTANCE ' + Math.floor(game.time) + ' m', 450, 42, 14, '#a7b5aa');
    }
    function drawMerge() {
        var ox = 237, oy = 42, size = 106, gap = 9;
        rect(ox - 12, oy - 12, 4 * size + 3 * gap + 24, 4 * size + 3 * gap + 24, '#0b120e', 14);
        game.grid.forEach(function (row, r) { row.forEach(function (value, c) {
            var x = ox + c * (size + gap), y = oy + r * (size + gap);
            rect(x, y, size, size, value ? value >= 64 ? '#63ff54' : '#17301d' : '#111a14', 10);
            if (value) { ctx.strokeStyle = 'rgba(106,255,84,.34)'; ctx.strokeRect(x, y, size, size); text(value, x + size / 2, y + size / 2, value > 999 ? 26 : 34, value >= 64 ? '#061008' : '#d7ffd2', 'center', 800); }
        }); });
        text('SWIPE OR USE ARROW KEYS', 450, 497, 13, '#819087');
    }
    function drawMemory() {
        var x0 = 188, y0 = 52, cw = 126, ch = 98, gap = 12;
        for (var i = 0; i < 16; i += 1) {
            var x = x0 + (i % 4) * (cw + gap), y = y0 + Math.floor(i / 4) * (ch + gap);
            var revealed = game.open.indexOf(i) >= 0 || game.matched.indexOf(i) >= 0;
            rect(x, y, cw, ch, revealed ? '#17321d' : '#101a14', 10);
            ctx.strokeStyle = revealed ? '#65ff54' : '#294232'; ctx.strokeRect(x, y, cw, ch);
            text(revealed ? game.cards[i] : 'IR', x + cw / 2, y + ch / 2, revealed ? 38 : 22, revealed ? '#c9ffc1' : '#60ff52', 'center', 800);
        }
        text(game.pairs + ' / 8 PAIRS', 450, 488, 13, '#9aa99e');
    }
    function drawReflex() {
        var ready = game.phase === 'ready';
        ctx.beginPath(); ctx.arc(450, 235, 113, 0, Math.PI * 2);
        ctx.fillStyle = ready ? '#65ff54' : '#ff5858';
        ctx.shadowColor = ready ? '#65ff54' : '#ff5858'; ctx.shadowBlur = 35; ctx.fill(); ctx.shadowBlur = 0;
        text(ready ? 'TAP!' : game.phase === 'waiting' ? 'WAIT' : 'FALSE START', 450, 238, 35, ready ? '#061008' : '#fff', 'center', 900);
        text('ROUND ' + game.round + ' / 5', 450, 425, 18, '#b7c4ba');
        if (game.rounds.length) text('LAST ' + game.rounds[game.rounds.length - 1] + ' ms', 450, 458, 13, '#7f9184');
    }
    function drawMines() {
        var left = 262, top = 72, size = 47;
        for (var i = 0; i < 64; i += 1) {
            var row = Math.floor(i / 8), col = i % 8, cell = game.grid[i], x = left + col * size, y = top + row * size;
            rect(x + 2, y + 2, size - 4, size - 4, cell.open ? '#17231b' : '#203629', 5);
            ctx.strokeStyle = cell.open ? '#304b36' : '#4e9a52'; ctx.strokeRect(x + 3, y + 3, size - 6, size - 6);
            if (cell.open && cell.mine) { text('✹', x + size / 2, y + size / 2, 25, '#ff6262'); }
            else if (cell.flag) text('⚑', x + size / 2, y + size / 2, 22, '#ffdc69');
            else if (cell.open && cell.number) text(cell.number, x + size / 2, y + size / 2, 22, ['#75f9ff', '#66ff76', '#ffd466', '#ff7474'][Math.min(3, cell.number - 1)]);
        }
        text('10 MINES · FIRST PICK IS SAFE', 450, 466, 13, '#9aa99e');
    }
    function drawWord() {
        text('UNSCRAMBLE THIS WORD', 450, 102, 14, '#96a69a');
        text(game.scrambled.split('').join('  '), 450, 205, 43, '#d7ffd2', 'center', 800);
        line(260, 279, 640, 279, '#3a7041', 2);
        text(game.typed || 'TYPE YOUR ANSWER', 450, 327, 28, game.typed ? '#65ff54' : '#718075');
        text('ENTER TO SUBMIT · SPACE TO SKIP', 450, 403, 13, '#9aa99e');
        text('WORDS SOLVED ' + Math.floor(game.score / 10), 450, 452, 14, '#b5c3b8');
    }
    function drawColors() {
        text('MATCH THIS COLOR', 450, 89, 15, '#9aa99e');
        rect(346, 111, 208, 43, colors[game.target].value, 9);
        text(colors[game.target].name, 450, 132, 18, '#081109', 'center', 900);
        for (var i = 0; i < 6; i += 1) {
            var x = 238 + (i % 3) * 142, y = 174 + Math.floor(i / 3) * 128;
            rect(x, y, 126, 112, '#111a14', 12);
            rect(x + 8, y + 8, 110, 75, colors[i].value, 9);
            text(colors[i].name, x + 63, y + 97, 12, '#d5e0d7');
        }
    }
    function drawStack() {
        var scroll = game.current ? Math.max(0, 230 - game.current.y) : 0;
        game.blocks.forEach(function (b, i) {
            rect(b.x, b.y + scroll, b.w, b.h, i % 2 ? '#40c948' : '#68ff58', 4);
            ctx.strokeStyle = '#c6ffc0'; ctx.strokeRect(b.x, b.y + scroll, b.w, b.h);
        });
        if (game.current) {
            rect(game.current.x, game.current.y + scroll, game.current.w, game.current.h, '#d5ffd2', 4);
            ctx.shadowColor = '#67ff54'; ctx.shadowBlur = 22; ctx.strokeStyle = '#67ff54'; ctx.strokeRect(game.current.x, game.current.y + scroll, game.current.w, game.current.h); ctx.shadowBlur = 0;
        }
        text('LEVEL ' + (game.score + 1), 450, 62, 16, '#9bab9f');
        text('TAP TO DROP', 450, 490, 13, '#9aa99e');
    }
    function drawLaser() {
        var size = 72, left = 270, top = 72;
        for (var r = 0; r < 5; r += 1) for (var c = 0; c < 5; c += 1) {
            var x = left + c * size, y = top + r * size;
            rect(x + 3, y + 3, size - 6, size - 6, '#101a14', 7);
            ctx.strokeStyle = '#294332'; ctx.strokeRect(x + 3, y + 3, size - 6, size - 6);
        }
        var points = [{ x: left + size / 2, y: top + size * 4.5 }], col = 0, row = 4, dx = 1, dy = 0, seen = {};
        for (var step = 0; step < 30; step += 1) {
            var key = col + ',' + row;
            if (seen[key + ':' + dx + ':' + dy]) break;
            seen[key + ':' + dx + ':' + dy] = true;
            if (game.mirrors[key]) {
                var mirror = game.mirrors[key];
                var centerX = left + col * size + size / 2, centerY = top + row * size + size / 2;
                if (mirror === '/') { line(centerX - 18, centerY + 18, centerX + 18, centerY - 18, '#e8ffe5', 5); }
                else { line(centerX - 18, centerY - 18, centerX + 18, centerY + 18, '#e8ffe5', 5); }
                var ndx = mirror === '/' ? -dy : dy, ndy = mirror === '/' ? -dx : dx; dx = ndx; dy = ndy;
            }
            col += dx; row += dy;
            if (col < 0 || col > 4 || row < 0 || row > 4) break;
            points.push({ x: left + col * size + size / 2, y: top + row * size + size / 2 });
            if (col === 4 && row === 0) break;
        }
        ctx.beginPath(); ctx.moveTo(points[0].x - size / 2, points[0].y);
        points.forEach(function (p) { ctx.lineTo(p.x, p.y); });
        ctx.strokeStyle = 'rgba(99,255,79,.34)'; ctx.lineWidth = 9; ctx.stroke();
        ctx.strokeStyle = '#baffaa'; ctx.lineWidth = 3; ctx.stroke();
        ctx.beginPath(); ctx.arc(left + 4.5 * size, top + .5 * size, 15, 0, Math.PI * 2); ctx.fillStyle = '#67ff54'; ctx.fill();
        text('SOURCE', left - 12, top + 4.5 * size + 3, 11, '#9aa99e', 'right');
        text('TARGET', left + 4.5 * size, top + 8, 11, '#9aa99e');
        text('ROTATE BOTH MIRRORS', 450, 468, 13, '#9aa99e');
    }
    function frame(now) {
        var dt = lastFrame ? Math.min((now - lastFrame) / 1000, .04) : 0;
        lastFrame = now;
        update(dt, now);
        draw();
        requestAnimationFrame(frame);
    }
    canvas.addEventListener('pointerdown', function (event) {
        event.preventDefault();
        var p = point(event);
        pointerStart = p;
        if (mode !== 'neon-merge-2048') handleDown(p);
        canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', function (event) {
        handleMove(point(event));
    });
    canvas.addEventListener('pointerup', function (event) {
        if (!pointerStart || mode !== 'neon-merge-2048' || !game || game.over) return;
        var p = point(event), dx = p.x - pointerStart.x, dy = p.y - pointerStart.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) > 25) moveMerge(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
        pointerStart = null;
    });
    canvas.addEventListener('contextmenu', function (event) { event.preventDefault(); });
    window.addEventListener('keydown', function (event) {
        if (!game || game.over) return;
        if (mode === 'neon-breaker') {
            if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') game.paddle.x = clamp(game.paddle.x - 34, 20, W - game.paddle.w - 20);
            if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') game.paddle.x = clamp(game.paddle.x + 34, 20, W - game.paddle.w - 20);
        } else if (mode === 'orbit-runner' && [' ', 'ArrowUp', 'w', 'W'].indexOf(event.key) >= 0) {
            event.preventDefault(); jump();
        } else if (mode === 'neon-merge-2048') {
            var dirs = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
            if (dirs[event.key]) { event.preventDefault(); moveMerge(dirs[event.key]); }
        } else if (mode === 'word-forge') {
            if (event.target === wordAnswer) return;
            if (event.key === 'Enter') {
                submitWord();
            } else if (event.key === ' ') {
                event.preventDefault(); nextWord(game); notice.textContent = 'New word.';
            } else if (event.key === 'Backspace') {
                game.typed = game.typed.slice(0, -1);
            } else if (/^[a-zA-Z]$/.test(event.key) && game.typed.length < game.word.length) {
                game.typed += event.key.toUpperCase();
            }
        } else if (mode === 'stack-circuit' && (event.key === ' ' || event.key === 'Enter')) {
            event.preventDefault(); dropStack();
        } else if (mode === 'reflex-reactor' && event.key === ' ') {
            event.preventDefault(); handleDown({ x: 450, y: 250 });
        }
    });
    if (flagButton) flagButton.addEventListener('click', function () {
        flagMode = !flagMode;
        flagButton.setAttribute('aria-pressed', flagMode ? 'true' : 'false');
        flagButton.textContent = flagMode ? 'Flag mode on' : 'Flag mode';
    });
    if (wordAnswer) wordAnswer.addEventListener('input', function () {
        if (game && !game.over) game.typed = wordAnswer.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, game.word.length);
    });
    if (wordForm) wordForm.addEventListener('submit', function (event) {
        event.preventDefault();
        if (wordAnswer && game) game.typed = wordAnswer.value.toUpperCase().replace(/[^A-Z]/g, '');
        submitWord();
    });
    if (wordSkip) wordSkip.addEventListener('click', function () {
        if (game && !game.over) { nextWord(game); if (wordAnswer) wordAnswer.value = ''; notice.textContent = 'New word.'; }
    });
    startButton.addEventListener('click', start);
    restartButton.addEventListener('click', start);
    updateHud();
    requestAnimationFrame(frame);
}());
