<?php
require_once __DIR__ . '/partials/config.php';
$games = ir_game_catalog();
$featured = array_values(array_filter($games, static function ($game) {
    return !empty($game['is_featured']);
}));
$newGames = array_values(array_filter($games, static function ($game) {
    return !empty($game['is_new']);
}));

$pageTitle = 'Free Online Arcade Games';
$currentPage = 'home';
$metaDescription = 'Play free online arcade games instantly. Discover original neon racing, puzzle, action and reflex games on iGameRecycled — no downloads required.';
$homeVideoUrl = ir_home_video_url();
require_once __DIR__ . '/partials/header.php';
?>
<section class="hero-panel">
    <div class="hero-grid">
        <div class="hero-copy">
            <p class="eyebrow"><span class="status-dot"></span> The next level is one click away</p>
            <h1>Enter the arcade.<br><span>Stay for the high score.</span></h1>
            <p>Original, quick-play games built for your browser. Jump into the action on desktop or mobile — no downloads, no waiting.</p>
            <div class="hero-actions">
                <a class="btn" href="<?php echo ir_escape(ir_url('games.php')); ?>">Explore all games <span aria-hidden="true">↗</span></a>
                <a class="btn btn-outline" href="<?php echo ir_escape(ir_url('games/neon-breaker.php')); ?>">Play Neon Breaker</a>
                <?php if ($homeVideoUrl !== '') { ?><a class="btn btn-outline" href="#cinematic-trailer">Watch the trailer <span aria-hidden="true">▶</span></a><?php } ?>
            </div>
            <div class="hero-proof"><span><b><?php echo count($games); ?></b> games to play</span><i></i><span>Free. Instant. Browser-first.</span></div>
        </div>
        <div class="hero-visual">
            <img src="<?php echo ir_escape(ir_url('img/ir-cinematic-hero.jpg')); ?>" alt="iGameRecycled's green-armored hero leaping into a glowing futuristic world" fetchpriority="high">
            <div class="hero-image-shade"></div>
            <div class="hero-stamp"><img src="<?php echo ir_escape(ir_url('img/ir-logo.png')); ?>" alt=""><small>PLAY<br>YOUR<br>WORLD</small></div>
            <span class="hero-image-caption">ORIGINAL ARCADE UNIVERSE</span>
        </div>
        <div class="hero-index">IGR <span>001 / PLAY</span></div>
    </div>
</section>

<?php if ($homeVideoUrl !== '') { ?>
<section class="container cinematic-trailer" id="cinematic-trailer" aria-labelledby="trailer-title">
    <div class="trailer-copy">
        <p class="eyebrow">The iGameRecycled universe</p>
        <h2 id="trailer-title">Enter the arcade.</h2>
        <p>Meet the hero. See the worlds. Then jump into the games.</p>
    </div>
    <video controls playsinline preload="none" poster="<?php echo ir_escape(ir_url('img/ir-cinematic-hero.jpg')); ?>" aria-label="iGameRecycled cinematic arcade trailer">
        <source src="<?php echo ir_escape($homeVideoUrl); ?>" type="<?php echo ir_escape($homeVideoType); ?>">
        Your browser does not support HTML video. <a href="<?php echo ir_escape($homeVideoUrl); ?>">Watch the iGameRecycled trailer</a>.
    </video>
</section>
<?php } ?>

<section class="container section-block featured-block">
    <div class="section-head">
        <div><p class="eyebrow">Pick your next obsession</p><h2>Featured games</h2></div>
        <a href="<?php echo ir_escape(ir_url('games.php')); ?>">View the full collection <span aria-hidden="true">↗</span></a>
    </div>
    <div class="game-grid">
        <?php foreach ($featured as $game) { require __DIR__ . '/partials/game-card.php'; } ?>
    </div>
</section>

<div class="container"><?php $adLabel = 'Advertisement'; $adHint = 'Ad placements will appear here when the site is approved.'; require __DIR__ . '/partials/ad-slot.php'; ?></div>

<section class="container section-block">
    <div class="section-head">
        <div><p class="eyebrow">Fresh from the arcade</p><h2>New games, new records</h2></div>
        <a href="<?php echo ir_escape(ir_url('games.php')); ?>">Find your game <span aria-hidden="true">↗</span></a>
    </div>
    <div class="game-grid">
        <?php foreach ($newGames as $game) { require __DIR__ . '/partials/game-card.php'; } ?>
    </div>
</section>

<section class="container arcade-note">
    <div class="arcade-note-mark" aria-hidden="true">IR<span>+</span></div>
    <div>
        <p class="eyebrow">Made for one more round</p>
        <h2>Small games.<br>Big replay energy.</h2>
        <p>From a quick reflex test to a puzzle worth solving, every iGameRecycled title is made to load fast, feel great on touchscreens, and give you a reason to beat your best.</p>
        <a class="text-link" href="<?php echo ir_escape(ir_url('guides.php')); ?>">Get better at your next game <span aria-hidden="true">↗</span></a>
    </div>
</section>

<section class="container quick-play section-block">
    <div class="section-head"><div><p class="eyebrow">Jump straight in</p><h2>Quick play</h2></div></div>
    <div class="quick-links">
        <?php foreach (array_slice($games, 0, 4) as $game) { ?>
            <a href="<?php echo ir_escape(ir_url('games/' . $game['file'])); ?>"><?php echo ir_escape($game['title']); ?><span aria-hidden="true">↗</span></a>
        <?php } ?>
    </div>
</section>
<?php require_once __DIR__ . '/partials/footer.php';
