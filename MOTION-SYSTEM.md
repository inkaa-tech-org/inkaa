# INKAA motion

The opening has five sticky landscape scenes. One wheel burst, swipe or arrow key advances one scene. A touch stays on one slide until the finger lifts. For wheels and trackpads the browser does not report finger lift. The first nonzero wheel sample starts moving the artwork in the input handler. A fresh impulse after a diminishing tail or a deliberate reversal can redirect the slide immediately. Otherwise a gap of more than 36 ms with an intervening quiet frame separates gestures. Time spent queued for rendering does not count as a gap. A new gesture need not wait for the animation to finish. The first and last scenes let outward vertical scrolling pass to the browser. Each scene has a real scroll position for history, keyboard and scrollbar navigation. Buttons select a scene directly. Arrows and horizontal swipes wrap at the ends. The landscapes and titles follow a critically damped spring that retains velocity and catches up as gestures accumulate.

One foreground SVG changes expression, follows the pointer and reacts to a tap, click or keyboard activation. It drops and bounces on Land, banks in a wingsuit in Sky, dives with a breathing regulator in Water, floats in an EVA suit in Space and spins a helmet drill Underground. The equipment folds away as it leaves the hero. It steers toward open space when its destination would cover content. The Research illustration is an isometric terrain model. The footer reflects the supplied wordmark in a canvas. Scrolling and pointer input wake the water animation for a few seconds.

The five scenes share a small WebGL2 star field that responds to scroll and pointer movement. It runs in a worker where available. When the hero leaves the screen the renderer stops. The introduction draws a rotating point cloud with pointer tilt and scroll rotation. A static vector globe remains available without Canvas or motion.

- Browser scroll timelines drive the progress indicator and photographic spreads. A visibility observer triggers each Home text entrance once. The hero changes perspective as it leaves the viewport. Inner page copy stays visible throughout scrolling. Move illustrations and atmospheric layers independently. One-time entrances keep their final frame on re-entry.
- Desktop domain articles share a sticky illustration area. The page measures section boundaries when layout changes and selects the corresponding landscape at 55% of viewport height in either direction. The same five landscapes appear inline on narrow screens, without JavaScript, or when motion is disabled.
- Device motion preferences are applied automatically. When motion is reduced, the scene controls switch images directly and the page skips pinning, section entrances and WebGL. Offscreen graphics stop animating. Tab visibility, context loss and history restoration are handled by the controller and orchestrator.
- The WebGL sky caps its drawing surface at 1.5 million pixels. Weather particles use at most 1.2 million pixels and update separately from the foreground camera. Phones and lower-powered devices keep the lighter settings. On larger devices, repeated slow frames lower background detail. Higher detail returns after scrolling settles.

Verify the home page on first load, scrolling forward and back, switching motion preferences and using browser history. Also verify the SVG fallback with no WebGL or JavaScript.

## tara and the terrain viewer

Links open complete HTML documents through the browser. Each page initializes its own header, images, motion and tara. The browser manages scroll restoration and its back/forward cache. Only the opening flag and next tap reaction are kept in tab storage for these interactions.

The approved Horizon flare and waking expression play on the first opening of Home per tab. A tab flag prevents replays. Section headings use a small stagger while body copy stays still. Mist, a rolling waterline, rising droplets, stars and cave ridges follow the existing fractional slide position in either direction. Frame sampling reduces decorative particles and canvas resolution under sustained load without changing the hero controls or tara's movement.

Point at or touch a photo to attract tara. Hold her for a spin or tap three times for a constellation. At the end of the footer she dips beneath the mirrored wordmark and sends ripples across the lake. Scroll away to bring her back.

tara looks around after about ten seconds of quiet, then naps. Movement wakes her. Three quick taps reveal stars. A complete turn of the terrain prompts a somersault.

The terrain uses a shared height field for the static SVG and a lazy-loaded orthographic renderer. Drag left or right to rotate. Desktop users can drag up and down to tilt. Touch users can scroll vertically and use High view. Arrow keys adjust both axes. Home and Reset restore the original camera. The route is illustrative.

## Inner pages

Chapter.tsx pairs each route with a landscape, expression and action. tara and the chapter button trigger the same choreography. The background follows the pointer and native scroll. Offscreen canvases stop drawing. Article links follow the section in view.

Defence and Security opens on a mountain pass. Select tara to switch between dusk and sunrise. Scroll through the imagined crossing or use its three chapter links. Check the landscape, clothing and expression in both directions.

Missing URLs serve the same 404 scene regardless of path depth. Each star can be collected once by pointer or keyboard. tara picks the next star and resets the scene after the third. Both exit links remain available throughout, including without JavaScript.

## Scenic layouts and navigation

Keep the header and menus above tara. Test full document loads, same-page anchors, touch menus and rapid scroll reversals with `pnpm exec playwright test navigation.spec.ts`.

Scenery.tsx draws the opening layers. FieldStories.tsx arranges the body of each detail page. Scroll position moves foreground and photographic layers at different rates while body text stays in place. Nearby studies ease into position on animation frames. Ordinary scroll, links, keyboard input and browser history stay native.

## Editorial screens

The statement screens in `Folio.tsx` pair a sans-serif line with a serif reply. Each uses an existing photograph, its own crop and a layout chosen for the chapter. Type stays readable throughout the entrance. The photograph moves underneath fixed lighting. Only the photo receives the scroll transform. The headline animation leaves letter spacing and line breaks unchanged. The desktop menu previews use compact destination artwork and respond to keyboard focus as well as hover.

Run `pnpm exec playwright test editorial.spec.ts` to check the preview menu, tara's gaze, lighting across all five scenes, mobile typography and keyboard focus.

## Image loading

The skeleton sits behind each landscape. Nearby images start loading before entering view. A failed request gets one retry at the other resolution. The fallback is static when both fail. The opening panorama and the two sticky image sequences retain an opaque layer until the next image decodes. In Domains and Defence & Security the current photo stays underneath the incoming image. Reversing a dissolve starts from the current opacity of each visible layer. The retiring image disappears in the same frame that the destination becomes the base.

Run `pnpm exec playwright test scroll-paint.spec.ts` to sample pixels through reverse dissolves and verify that highlighting a preview or topic does not resize its row.
