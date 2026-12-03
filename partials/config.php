<?php
if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

function ir_portal_base_path()
{
    $scriptName = isset($_SERVER['SCRIPT_NAME']) ? (string) $_SERVER['SCRIPT_NAME'] : '';
    $dir = str_replace('\\', '/', dirname($scriptName));

    if ($dir === '/' || $dir === '.') {
        return '';
    }

    if (substr($dir, -6) === '/games') {
        $dir = substr($dir, 0, -6);
    }

    return rtrim($dir, '/');
}

function ir_url($path = '')
{
    $base = ir_portal_base_path();
    $path = ltrim((string) $path, '/');

    if ($path === '') {
        return $base === '' ? '/' : $base . '/';
    }

    return ($base === '' ? '' : $base) . '/' . $path;
}

function ir_escape($value)
{
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}

function ir_site_url()
{
    $siteUrl = rtrim((string) getenv('IR_SITE_URL'), '/');

    if ($siteUrl === '') {
        return '';
    }

    $parts = parse_url($siteUrl);
    if (
        !is_array($parts) ||
        !isset($parts['scheme'], $parts['host']) ||
        $parts['scheme'] !== 'https' ||
        (isset($parts['path']) && $parts['path'] !== '' && $parts['path'] !== '/') ||
        isset($parts['query']) ||
        isset($parts['fragment'])
    ) {
        return '';
    }

    return $siteUrl;
}

function ir_home_video_url()
{
    $video = trim((string) getenv('IR_HOME_VIDEO_URL'));
    if ($video === '') {
        $localVideo = 'video/ir-proximamente-1-3.mp4';
        return is_file(__DIR__ . '/../' . $localVideo) ? ir_url($localVideo) : '';
    }

    $parts = parse_url($video);
    if (is_array($parts) && isset($parts['scheme'], $parts['host'])) {
        $extension = strtolower(pathinfo(isset($parts['path']) ? $parts['path'] : '', PATHINFO_EXTENSION));
        if ($parts['scheme'] === 'https' && in_array($extension, array('mp4', 'webm'), true)) {
            return $video;
        }
    } elseif (preg_match('/\A[a-zA-Z0-9._\/-]+\.(?:mp4|webm)\z/i', $video) && strpos($video, '..') === false) {
        return is_file(__DIR__ . '/../' . $video) ? ir_url($video) : '';
    }

    trigger_error('IR_HOME_VIDEO_URL must be a public HTTPS MP4/WebM URL or a path to an existing local MP4/WebM file.', E_USER_WARNING);
    return '';
}

function ir_game_catalog()
{
    return array(
        array(
            'title' => 'Neon Archer',
            'slug' => 'archery',
            'file' => 'archery.php',
            'thumb' => '../img/thumbnail-archery.svg',
            'category' => 'Shooter',
            'description' => 'Aim with precision and hit moving targets in a neon shooting challenge.',
            'is_featured' => true,
            'is_new' => false,
            'tags' => array('aim', 'arcade', 'precision')
        ),
        array(
            'title' => 'Neon Duck Hunt',
            'slug' => 'duck-hunt',
            'file' => 'duck-hunt.php',
            'thumb' => '../img/thumbnail-duck-hunt.svg',
            'category' => 'Shooter',
            'description' => 'Track fast targets, react quickly, and improve your accuracy streak.',
            'is_featured' => true,
            'is_new' => false,
            'tags' => array('reaction', 'targets', 'arcade')
        ),
        array(
            'title' => 'Neon Flappy',
            'slug' => 'neon-flappy',
            'file' => 'neon-flappy.php',
            'thumb' => '../img/thumbnail-neon-flappy.svg',
            'category' => 'Endless',
            'description' => 'Fly between obstacles and survive as long as possible in classic endless mode.',
            'is_featured' => true,
            'is_new' => false,
            'tags' => array('endless', 'tap', 'reflex')
        ),
        array(
            'title' => 'Neon Flappy V2',
            'slug' => 'neon-flappy-v2',
            'file' => 'neon-flappy-v2.php',
            'thumb' => '../img/thumbnail-flappy-v2.svg',
            'category' => 'Endless',
            'description' => 'Take on a harder variation with faster pacing and tighter lanes.',
            'is_featured' => false,
            'is_new' => true,
            'tags' => array('endless', 'hard mode', 'skill')
        ),
        array(
            'title' => 'Nitro Highway',
            'slug' => 'nitro-highway',
            'file' => 'nitro-highway.php',
            'thumb' => '../img/thumbnail-nitro-highway.svg',
            'category' => 'Racing',
            'description' => 'Drive through neon traffic and keep your combo alive at high speed.',
            'is_featured' => true,
            'is_new' => false,
            'tags' => array('cars', 'speed', 'arcade')
        ),
        array(
            'title' => 'Nitro Highway 2',
            'slug' => 'nitro-highway-2',
            'file' => 'nitro-highway-2.php',
            'thumb' => '../img/thumbnail-nitro-highway-2.svg',
            'category' => 'Racing',
            'description' => 'Sequel with denser traffic patterns and upgraded visual intensity.',
            'is_featured' => false,
            'is_new' => true,
            'tags' => array('cars', 'dodging', 'high score')
        ),
        array(
            'title' => 'Neon Snake',
            'slug' => 'snake',
            'file' => 'snake.php',
            'thumb' => '../img/thumbnail-snake.svg',
            'category' => 'Classic',
            'description' => 'Grow your neon snake, avoid collisions, and chase a new top score.',
            'is_featured' => false,
            'is_new' => false,
            'tags' => array('classic', 'grid', 'strategy')
        ),
        array(
            'title' => 'Neon Spaceman',
            'slug' => 'spaceman',
            'file' => 'spaceman.php',
            'thumb' => '../img/thumbnail-spaceman.svg',
            'category' => 'Action',
            'description' => 'Jump through space-themed hazards and survive the escalating challenge.',
            'is_featured' => false,
            'is_new' => true,
            'tags' => array('platform', 'timing', 'space')
        ),
        array(
            'title' => 'Neon Breaker',
            'slug' => 'neon-breaker',
            'file' => 'neon-breaker.php',
            'thumb' => '../img/thumbnail-neon-breaker.svg',
            'category' => 'Arcade',
            'description' => 'Smash through glowing blocks, keep the ball alive, and chase a bigger combo.',
            'how_to_play' => 'Move the paddle to keep the energy ball in play. Break every neon block to clear the stage; you have three lives.',
            'controls' => 'Move with A/D or the left and right arrow keys. On touchscreens, drag the paddle or tap the side you want to move toward.',
            'is_featured' => true,
            'is_new' => true,
            'tags' => array('breakout', 'brick breaker', 'paddle', 'high score')
        ),
        array(
            'title' => 'Orbit Runner',
            'slug' => 'orbit-runner',
            'file' => 'orbit-runner.php',
            'thumb' => '../img/thumbnail-orbit-runner.svg',
            'category' => 'Endless',
            'description' => 'Leap over alien hazards and collect energy as your run speeds up.',
            'how_to_play' => 'Jump over incoming barriers and collect energy orbs. The longer you survive, the faster the run becomes.',
            'controls' => 'Press Space, W, or the up arrow to jump. Tap the playfield on mobile.',
            'is_featured' => true,
            'is_new' => true,
            'tags' => array('runner', 'space', 'jump', 'endless')
        ),
        array(
            'title' => 'Neon Merge 2048',
            'slug' => 'neon-merge-2048',
            'file' => 'neon-merge-2048.php',
            'thumb' => '../img/thumbnail-neon-merge-2048.svg',
            'category' => 'Puzzle',
            'description' => 'Slide matching tiles together, build bigger numbers, and beat your best score.',
            'how_to_play' => 'Slide the numbered tiles in any direction. Equal tiles merge; reach 2048 and keep playing to set a new record.',
            'controls' => 'Use the arrow keys or swipe the board in the direction you want to move.',
            'is_featured' => true,
            'is_new' => true,
            'tags' => array('2048', 'number puzzle', 'merge', 'strategy')
        ),
        array(
            'title' => 'Memory Matrix',
            'slug' => 'memory-matrix',
            'file' => 'memory-matrix.php',
            'thumb' => '../img/thumbnail-memory-matrix.svg',
            'category' => 'Puzzle',
            'description' => 'Flip the cards, find every matching pair, and train your visual memory.',
            'how_to_play' => 'Reveal two cards at a time and remember their positions. Match all eight pairs before the timer reaches zero.',
            'controls' => 'Click or tap two cards to reveal them.',
            'is_featured' => false,
            'is_new' => true,
            'tags' => array('memory', 'matching', 'brain game', 'cards')
        ),
        array(
            'title' => 'Reflex Reactor',
            'slug' => 'reflex-reactor',
            'file' => 'reflex-reactor.php',
            'thumb' => '../img/thumbnail-reflex-reactor.svg',
            'category' => 'Reaction',
            'description' => 'Wait for the signal, react in a flash, and compare your five-round average.',
            'how_to_play' => 'Wait until the red signal turns green, then click as quickly as you can. A premature click resets the round.',
            'controls' => 'Click, tap, or press Space when the signal turns green. Complete five rounds to see your average.',
            'is_featured' => false,
            'is_new' => true,
            'tags' => array('reaction time', 'reflex test', 'speed', 'challenge')
        ),
        array(
            'title' => 'Neon Mines',
            'slug' => 'neon-mines',
            'file' => 'neon-mines.php',
            'thumb' => '../img/thumbnail-neon-mines.svg',
            'category' => 'Puzzle',
            'description' => 'Read the clues, flag the danger zones, and clear the board without a blast.',
            'how_to_play' => 'Reveal safe cells and use adjacent-number clues to locate ten hidden mines. Flag every mine to clear the board.',
            'controls' => 'Click or tap a cell to reveal it. Turn on Flag mode to mark suspected mines.',
            'is_featured' => false,
            'is_new' => true,
            'tags' => array('minesweeper', 'logic', 'strategy', 'grid')
        ),
        array(
            'title' => 'Word Forge',
            'slug' => 'word-forge',
            'file' => 'word-forge.php',
            'thumb' => '../img/thumbnail-word-forge.svg',
            'category' => 'Puzzle',
            'description' => 'Unscramble the arcade words before the timer runs out in this quick word game.',
            'how_to_play' => 'Rearrange the scrambled letters into an arcade-themed word. Solve as many as you can in one minute.',
            'controls' => 'Type your answer and press Enter. Backspace removes a letter; Space skips the word.',
            'is_featured' => false,
            'is_new' => true,
            'tags' => array('word puzzle', 'anagram', 'vocabulary', 'brain game')
        ),
        array(
            'title' => 'Color Dash',
            'slug' => 'color-dash',
            'file' => 'color-dash.php',
            'thumb' => '../img/thumbnail-color-dash.svg',
            'category' => 'Reaction',
            'description' => 'Match the target color before it changes in this fast, mobile-friendly challenge.',
            'how_to_play' => 'Tap the matching color among six choices. Correct picks add points; wrong picks cost time.',
            'controls' => 'Click or tap the matching color tile. Use the visual color and label together.',
            'is_featured' => false,
            'is_new' => true,
            'tags' => array('color match', 'reaction', 'speed', 'arcade')
        ),
        array(
            'title' => 'Stack Circuit',
            'slug' => 'stack-circuit',
            'file' => 'stack-circuit.php',
            'thumb' => '../img/thumbnail-stack-circuit.svg',
            'category' => 'Arcade',
            'description' => 'Drop each moving platform with perfect timing and stack your way to the top.',
            'how_to_play' => 'Drop each moving block so it lands on the stack below. A smaller overlap means a narrower platform on the next level.',
            'controls' => 'Click, tap, or press Space to drop the moving platform.',
            'is_featured' => false,
            'is_new' => true,
            'tags' => array('stacking', 'timing', 'arcade', 'precision')
        ),
        array(
            'title' => 'Laser Logic',
            'slug' => 'laser-logic',
            'file' => 'laser-logic.php',
            'thumb' => '../img/thumbnail-laser-logic.svg',
            'category' => 'Puzzle',
            'description' => 'Rotate the mirrors to guide a neon beam through the maze to its target.',
            'how_to_play' => 'Rotate the two mirrors to guide the laser from the emitter to the receiver. Trace the beam path before you make a move.',
            'controls' => 'Click or tap a mirror to rotate it. Connect the beam to the target to solve the puzzle.',
            'is_featured' => false,
            'is_new' => true,
            'tags' => array('laser puzzle', 'logic', 'maze', 'mirrors')
        ),
    );
}

function ir_categories()
{
    $categories = array();

    foreach (ir_game_catalog() as $game) {
        $categories[] = $game['category'];
    }

    $categories = array_values(array_unique($categories));
    sort($categories);

    return $categories;
}
