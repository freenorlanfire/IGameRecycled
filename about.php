<?php
require_once __DIR__ . '/partials/config.php';
$pageTitle = 'About the Arcade';
$currentPage = 'about';
$metaDescription = 'Meet iGameRecycled, an original browser arcade creating fast, accessible mini-games for desktop and mobile players.';
require_once __DIR__ . '/partials/header.php';
?>
<section class="container section-block prose">
    <p class="eyebrow">The story behind the signal</p>
    <h1>Built for one more round.</h1>
    <p>iGameRecycled is an independent browser arcade built around original, quick-play experiences. Each game is designed to load directly in your browser and work with familiar keyboard, mouse, and touch controls.</p>
    <h2>Our approach</h2>
    <p>We bring a connected neon-arcade identity to different kinds of play: action, racing, reflex challenges, and puzzles. That variety gives players a quick way to find the kind of challenge they want without installing an app.</p>
    <h2>Designed for the open web</h2>
    <p>Games are free to start, responsive across common screen sizes, and supported with clear instructions. We aim to publish useful game tips and original experiences alongside the catalog, rather than relying on copied game descriptions.</p>
    <p>Have an idea or found a problem? <a class="text-link" href="<?php echo ir_escape(ir_url('contact.php')); ?>">Send us a message.</a></p>
</section>
<?php require_once __DIR__ . '/partials/footer.php';
