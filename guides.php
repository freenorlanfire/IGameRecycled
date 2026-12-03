<?php
require_once __DIR__ . '/partials/config.php';
$pageTitle = 'Arcade Game Tips & Guides';
$currentPage = 'guides';
$metaDescription = 'Practical tips for arcade games: improve your Neon Breaker aim, solve 2048 puzzles, build memory, and react faster.';
require_once __DIR__ . '/partials/header.php';
?>
<section class="container section-block prose">
    <p class="eyebrow">Play smarter, then beat your best</p>
    <h1>Arcade tips &amp; game guides</h1>
    <p>Short browser games reward clear decisions. Use these practical strategies to build consistency across the iGameRecycled arcade.</p>
    <h2>Keep the ball in play in <a class="text-link" href="<?php echo ir_escape(ir_url('games/neon-breaker.php')); ?>">Neon Breaker</a></h2>
    <p>Track the ball's next landing point instead of following it with large paddle movements. Keep the paddle near the center until the ball commits to a side, then make a controlled adjustment. Hitting near a paddle edge changes the ball's angle and can help you reach blocks near the wall.</p>
    <h2>Plan the next move in <a class="text-link" href="<?php echo ir_escape(ir_url('games/neon-merge-2048.php')); ?>">Neon Merge 2048</a></h2>
    <p>Choose one corner for your largest tile and avoid moving it away from that corner. Build matching values in descending order along one edge; unnecessary direction changes scatter high tiles and reduce open spaces.</p>
    <h2>Remember positions in <a class="text-link" href="<?php echo ir_escape(ir_url('games/memory-matrix.php')); ?>">Memory Matrix</a></h2>
    <p>When cards do not match, remember both symbols and their positions. Turn the board into small landmarks by scanning one row at a time instead of opening random pairs.</p>
    <h2>Wait for the signal in <a class="text-link" href="<?php echo ir_escape(ir_url('games/reflex-reactor.php')); ?>">Reflex Reactor</a></h2>
    <p>Anticipation causes false starts. Keep your finger ready but relaxed, watch for the color change, and compare the five-round average rather than judging yourself on a single result.</p>
    <h2>Use clues in <a class="text-link" href="<?php echo ir_escape(ir_url('games/neon-mines.php')); ?>">Neon Mines</a></h2>
    <p>A numbered square counts mines in the eight surrounding cells. Start with cells that have only one unopened neighbor, then update your deductions whenever a new square is revealed.</p>
    <h2>Play with rhythm</h2>
    <p>For <a class="text-link" href="<?php echo ir_escape(ir_url('games/orbit-runner.php')); ?>">Orbit Runner</a> and <a class="text-link" href="<?php echo ir_escape(ir_url('games/stack-circuit.php')); ?>">Stack Circuit</a>, use deliberate taps and watch patterns, not just the moving obstacle. A steady rhythm is easier to repeat than last-second corrections.</p>
</section>
<?php require_once __DIR__ . '/partials/footer.php';
