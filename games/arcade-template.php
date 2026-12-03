<?php
require_once __DIR__ . '/../partials/config.php';

$gameSlug = isset($gameSlug) ? (string) $gameSlug : '';
$game = null;
foreach (ir_game_catalog() as $catalogGame) {
    if ($catalogGame['slug'] === $gameSlug) {
        $game = $catalogGame;
        break;
    }
}

if ($game === null) {
    http_response_code(404);
    $pageTitle = 'Game not found';
    $currentPage = 'games';
    $metaDescription = 'This arcade game could not be found.';
    require __DIR__ . '/../partials/header.php';
    echo '<section class="container section-block prose"><h1>Game not found</h1><p>This game is not available in the arcade.</p><a class="btn" href="' . ir_escape(ir_url('games.php')) . '">Back to the games</a></section>';
    require __DIR__ . '/../partials/footer.php';
    exit;
}

$pageTitle = $game['title'] . ' - Free Online Game';
$currentPage = 'games';
$metaDescription = $game['description'] . ' Play free in your browser on desktop or mobile, with no download required.';
$socialImage = ir_url(ltrim($game['thumb'], './'));
require_once __DIR__ . '/../partials/header.php';

$siteUrl = ir_site_url();
$structuredGame = array(
    '@context' => 'https://schema.org',
    '@type' => 'VideoGame',
    'name' => $game['title'],
    'description' => $metaDescription,
    'gamePlatform' => 'Web browser',
    'genre' => $game['category'],
    'playMode' => 'SinglePlayer',
    'applicationCategory' => 'Game'
);
if ($siteUrl !== '') {
    $structuredGame['url'] = $siteUrl . (string) $_SERVER['SCRIPT_NAME'];
    $structuredGame['image'] = $siteUrl . ir_url(ltrim($game['thumb'], './'));
}
?>
<script type="application/ld+json"><?php echo json_encode($structuredGame, JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT); ?></script>
<section class="game-page" data-arcade-game="<?php echo ir_escape($gameSlug); ?>">
    <nav class="game-breadcrumb" aria-label="Breadcrumb"><a href="<?php echo ir_escape(ir_url('index.php')); ?>">Home</a><span aria-hidden="true">/</span><a href="<?php echo ir_escape(ir_url('games.php')); ?>">Games</a><span aria-hidden="true">/</span><span><?php echo ir_escape($game['title']); ?></span></nav>
    <div class="game-heading">
        <div>
            <p class="eyebrow"><?php echo ir_escape($game['category']); ?> · Free browser game</p>
            <h1><?php echo ir_escape($game['title']); ?></h1>
            <p><?php echo ir_escape($game['description']); ?> Play instantly on desktop or mobile — no download required.</p>
        </div>
        <a class="btn btn-outline" href="<?php echo ir_escape(ir_url('games.php')); ?>">← All games</a>
    </div>

    <div class="game-stage">
        <div class="game-hud">
            <div class="game-stats" aria-live="polite">
                <span class="game-stat"><small>SCORE</small><strong data-score>0</strong></span>
                <span class="game-stat"><small>TIME</small><strong data-time>--</strong></span>
                <span class="game-stat"><small>BEST</small><strong data-best>0</strong></span>
            </div>
            <div class="game-controls-tools">
                <?php if ($gameSlug === 'neon-mines') { ?><button class="icon-button" type="button" data-flag-toggle aria-pressed="false">Flag mode</button><?php } ?>
                <button class="icon-button" type="button" data-game-restart>Restart</button>
            </div>
        </div>
        <div class="game-canvas-wrap">
            <canvas id="arcade-canvas" width="900" height="520" tabindex="0" role="application" aria-label="<?php echo ir_escape($game['title']); ?> game area"></canvas>
            <div class="game-overlay" data-game-overlay>
                <div class="overlay-card">
                    <p class="eyebrow">iGameRecycled original</p>
                    <h2 data-overlay-title><?php echo ir_escape($game['title']); ?></h2>
                    <p data-overlay-copy><?php echo ir_escape($game['how_to_play']); ?></p>
                    <button class="btn" type="button" data-game-start>Start playing <span aria-hidden="true">↗</span></button>
                </div>
            </div>
        </div>
    </div>
    <?php if ($gameSlug === 'word-forge') { ?>
    <form class="word-entry" data-word-form>
        <label for="word-answer">Your answer</label>
        <input id="word-answer" type="text" autocomplete="off" autocapitalize="characters" maxlength="12" placeholder="Type the arcade word" data-word-answer>
        <button class="btn btn-small" type="submit">Submit answer</button>
        <button class="icon-button" type="button" data-word-skip>Skip word</button>
    </form>
    <?php } ?>
    <p class="game-notice" data-game-notice aria-live="polite"></p>

    <div class="game-help">
        <article><h2>How to play <?php echo ir_escape($game['title']); ?></h2><p><?php echo ir_escape($game['how_to_play']); ?></p></article>
        <article><h2>Controls</h2><p><?php echo ir_escape($game['controls']); ?></p></article>
    </div>

    <section class="game-more section-block">
        <div class="section-head"><div><p class="eyebrow">Keep the streak going</p><h2>More games to play</h2></div><a href="<?php echo ir_escape(ir_url('games.php')); ?>">Browse all ↗</a></div>
        <div class="game-grid">
            <?php
            $moreGames = array_values(array_filter(ir_game_catalog(), static function ($item) use ($gameSlug) {
                return $item['slug'] !== $gameSlug;
            }));
            foreach (array_slice($moreGames, 0, 4) as $game) {
                require __DIR__ . '/../partials/game-card.php';
            }
            ?>
        </div>
    </section>
</section>
<script defer src="<?php echo ir_escape(ir_url('js/arcade-minigames.js')); ?>"></script>
<?php require_once __DIR__ . '/../partials/footer.php';
