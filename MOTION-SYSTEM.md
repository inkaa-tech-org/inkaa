# INKAA motion

The opening uses native vertical scrolling with a sticky viewport. Five landscape crops move sideways at a different speed from the background imagery and titles. Scrolling in reverse retraces the sequence. The progress segments and arrows select scenes directly. The panels settle without altering the visitor’s scroll position after input stops.

One SVG mascot changes expression with the scene, follows the pointer and reacts to a tap, click or keyboard activation. It stays in a fixed foreground layer and steers toward open space when its destination would cover content. Scene changes use a critically damped spring that preserves velocity on reversals. The Research illustration is an isometric terrain model. The footer reflects the supplied wordmark in a canvas. Scrolling and pointer input wake the water animation for a few seconds.

The five scenes share a small WebGL2 star field that responds to scroll and pointer movement. It runs in a worker where available. When the hero leaves the screen the renderer stops. The introduction draws a rotating point cloud with pointer tilt and scroll rotation. A static vector globe remains available without Canvas or motion.

- Native browser scrolling drives GSAP ScrollTrigger. The hero changes perspective as it leaves the viewport. Reveals move visible content by at most 48 CSS pixels. The page never relies on a reveal for legibility.
- Desktop domain articles share a sticky illustration area. ScrollTrigger selects the corresponding landscape at 55% of viewport height in either direction. The same five landscapes appear inline on narrow screens, without JavaScript, or when motion is disabled.
- Device motion preferences are applied automatically. When motion is reduced, the scene controls switch images directly and the page skips pinning, GSAP and WebGL. Offscreen graphics stop animating. Tab visibility, context loss and history restoration are handled by the controller and orchestrator.
- Cap the canvas at 1.5 million pixels. Small screens and lower-powered devices cap the pixel ratio at 1×. All devices target 60 fps and reduce quality if 24 sampled frames average over 28 ms. These are targets, not hardware guarantees.

Verify the home page on first load, scrolling forward and back, switching motion preferences and using browser history. Also verify the SVG fallback with no WebGL or JavaScript.
