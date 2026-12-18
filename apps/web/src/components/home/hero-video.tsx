'use client';

import * as React from 'react';

/**
 * Decorative looping background. React does not render the `muted` attribute on the server, and
 * browsers refuse to autoplay a video that is not muted, so playback starts from an effect.
 * Visitors who prefer reduced motion keep the poster.
 */
export function HeroVideo() {
  const ref = React.useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    video.muted = true;
    video.play().catch(() => {
      /* Autoplay blocked (e.g. low-power mode): the poster stays. */
    });
  }, []);

  return (
    <video
      ref={ref}
      className="absolute inset-0 size-full object-cover"
      poster="/hero/install-poster.webp"
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      tabIndex={-1}
    >
      <source src="/hero/install-mobile.mp4" type="video/mp4" media="(max-width: 767px)" />
      <source src="/hero/install-1600.mp4" type="video/mp4" />
    </video>
  );
}
