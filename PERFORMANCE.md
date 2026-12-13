# Performance

The Vite build outputs static route HTML, hashed browser assets, external CSS and local fonts. The server renderer and MDX compiler remain outside the public build. Only the contact route needs browser-side React. The homepage loads a separate star field module after paint and uses the same basic composition without WebGL.

Keep the viewport and logo dimensions explicit. Reuse each domain illustration across responsive layouts. Limit animated work to visible sections and honour reduced motion. See MOTION-SYSTEM.md for GPU settings.

Run `pnpm test:lighthouse` against a fresh production build without concurrent test workloads. Review `reports/lighthouse-report.md` and the per-route JSON. Targets are performance of 95 or better and scores of 100 in accessibility, best practices and SEO on desktop and mobile. Results depend on the device and throttling profile.

The local static preview uses the same response policy as the generated headers, omitting the HTTPS upgrade on loopback. Apply immutable caching to hashed assets and local fonts while keeping HTML revalidatable.
