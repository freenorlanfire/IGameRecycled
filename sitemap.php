<?php
require_once __DIR__ . '/partials/config.php';

$siteUrl = ir_site_url();
if ($siteUrl === '') {
    http_response_code(503);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'Configure IR_SITE_URL with the public HTTPS site URL before publishing the sitemap.';
    exit;
}

$paths = array(
    'index.php',
    'games.php',
    'categories.php',
    'guides.php',
    'about.php',
    'contact.php',
    'privacy.php',
    'cookies.php',
    'terms.php',
    'affiliate-disclosure.php'
);
foreach (ir_game_catalog() as $game) {
    $paths[] = 'games/' . $game['file'];
}

header('Content-Type: application/xml; charset=utf-8');
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<?php foreach ($paths as $path) { ?>
    <url><loc><?php echo htmlspecialchars($siteUrl . ir_url($path), ENT_XML1 | ENT_QUOTES, 'UTF-8'); ?></loc></url>
<?php } ?>
</urlset>
