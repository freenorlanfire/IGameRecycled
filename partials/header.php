<?php
$pageTitle = isset($pageTitle) ? (string) $pageTitle : 'iGameRecycled';
$currentPage = isset($currentPage) ? (string) $currentPage : '';
$metaDescription = isset($metaDescription) ? (string) $metaDescription : 'iGameRecycled arcade portal with quick-play browser games.';
$portalBase = ir_portal_base_path();
$siteUrl = ir_site_url();
$canonicalUrl = $siteUrl !== '' && isset($_SERVER['SCRIPT_NAME'])
    ? $siteUrl . (string) $_SERVER['SCRIPT_NAME']
    : '';
$socialImageUrl = $siteUrl !== '' && isset($socialImage)
    ? $siteUrl . (string) $socialImage
    : ($siteUrl !== '' ? $siteUrl . ir_url('img/ir-cinematic-hero.jpg') : '');
$homeVideoUrl = isset($homeVideoUrl) ? (string) $homeVideoUrl : '';
$homeVideoPath = (string) parse_url($homeVideoUrl, PHP_URL_PATH);
$homeVideoType = strtolower(pathinfo($homeVideoPath, PATHINFO_EXTENSION)) === 'webm' ? 'video/webm' : 'video/mp4';
$socialVideoUrl = strpos($homeVideoUrl, 'https://') === 0
    ? $homeVideoUrl
    : ($siteUrl !== '' && $homeVideoUrl !== '' ? $siteUrl . $homeVideoUrl : '');
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="<?php echo ir_escape($metaDescription); ?>">
    <title><?php echo ir_escape($pageTitle); ?> | iGameRecycled</title>
    <?php if ($canonicalUrl !== '') { ?>
    <link rel="canonical" href="<?php echo ir_escape($canonicalUrl); ?>">
    <meta property="og:url" content="<?php echo ir_escape($canonicalUrl); ?>">
    <?php } ?>
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="iGameRecycled">
    <meta property="og:title" content="<?php echo ir_escape($pageTitle); ?> | iGameRecycled">
    <meta property="og:description" content="<?php echo ir_escape($metaDescription); ?>">
    <?php if ($socialImageUrl !== '') { ?><meta property="og:image" content="<?php echo ir_escape($socialImageUrl); ?>"><?php } ?>
    <?php if ($socialVideoUrl !== '') { ?><meta property="og:video" content="<?php echo ir_escape($socialVideoUrl); ?>"><meta property="og:video:type" content="<?php echo ir_escape($homeVideoType); ?>"><?php } ?>
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="<?php echo ir_escape($pageTitle); ?> | iGameRecycled">
    <meta name="twitter:description" content="<?php echo ir_escape($metaDescription); ?>">
    <?php if ($socialImageUrl !== '') { ?><meta name="twitter:image" content="<?php echo ir_escape($socialImageUrl); ?>"><?php } ?>
    <link rel="icon" type="image/png" href="<?php echo ir_escape(ir_url('img/ir-logo.png')); ?>">
    <link rel="stylesheet" href="<?php echo ir_escape(ir_url('css/app.css')); ?>">
    <link rel="stylesheet" href="<?php echo ir_escape(ir_url('css/games.css')); ?>">
    <link rel="stylesheet" href="<?php echo ir_escape(ir_url('css/responsive.css')); ?>">
    <script type="application/ld+json"><?php
        $websiteData = array(
            '@context' => 'https://schema.org',
            '@type' => 'WebSite',
            'name' => 'iGameRecycled',
            'description' => $metaDescription
        );
        if ($siteUrl !== '') {
            $websiteData['url'] = $siteUrl . ir_url('index.php');
        }
        echo json_encode($websiteData, JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);
    ?></script>
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8917055252143931"
     crossorigin="anonymous"></script>
</head>
<body>
<div class="site-shell">
    <header class="site-header" id="top">
        <div class="container nav-row">
            <a class="brand" href="<?php echo ir_escape(ir_url('index.php')); ?>" aria-label="iGameRecycled home">
                <img src="<?php echo ir_escape(ir_url('img/ir-logo.png')); ?>" alt="iGameRecycled IR logo">
                <span>iGame<span class="brand-accent">Recycled</span></span>
            </a>
            <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-menu" data-menu-toggle>
                <span></span><span></span><span></span>
                <span class="sr-only">Open navigation menu</span>
            </button>
            <nav class="site-nav" id="site-menu" data-menu>
                <a href="<?php echo ir_escape(ir_url('index.php')); ?>"<?php echo $currentPage === 'home' ? ' class="active"' : ''; ?>>Home</a>
                <a href="<?php echo ir_escape(ir_url('games.php')); ?>"<?php echo $currentPage === 'games' ? ' class="active"' : ''; ?>>Play</a>
                <a href="<?php echo ir_escape(ir_url('categories.php')); ?>"<?php echo $currentPage === 'categories' ? ' class="active"' : ''; ?>>Categories</a>
                <a href="<?php echo ir_escape(ir_url('guides.php')); ?>"<?php echo $currentPage === 'guides' ? ' class="active"' : ''; ?>>Game guides</a>
                <a href="<?php echo ir_escape(ir_url('about.php')); ?>"<?php echo $currentPage === 'about' ? ' class="active"' : ''; ?>>About</a>
                <a href="<?php echo ir_escape(ir_url('contact.php')); ?>"<?php echo $currentPage === 'contact' ? ' class="active"' : ''; ?>>Contact</a>
            </nav>
        </div>
    </header>
    <main class="site-main">
