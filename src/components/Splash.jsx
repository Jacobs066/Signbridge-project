import { useEffect, useRef } from 'react'

export default function Splash({ onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const startRef = useRef(null)
  useEffect(() => {
    // focus the primary action for keyboard users
    if (startRef.current) startRef.current.focus()
  }, [])

  return (
    <div className="splash-overlay">
      <div className="splash-card film-grain" role="dialog" aria-modal="true" aria-labelledby="splash-motto">

        <div className="ripple-wrap">
          <div className="ripple-circle r1" />
          <div className="ripple-circle r2" />
          <div className="ripple-circle r3" />

          {/* avatar: two open signing hands */}
          <div className="relative z-10 flex items-center justify-center" aria-hidden>
            <svg width="132" height="132" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* left hand -- the wave animation sets CSS transform, which would
                  override an SVG transform attribute on the same group, so the
                  mirror transform lives on a separate outer group */}
              <g className="hand left">
                <rect x="12" y="20" width="3.6" height="16" rx="1.8" className="fill-accent" />
                <rect x="16.6" y="16" width="3.6" height="20" rx="1.8" className="fill-accent" />
                <rect x="21.2" y="18" width="3.6" height="18" rx="1.8" className="fill-accent" />
                <rect x="25.8" y="22" width="3.6" height="14" rx="1.8" className="fill-accent" />
                <rect x="11" y="32" width="19" height="15" rx="7" className="fill-accent" />
                <rect x="6.5" y="33" width="4" height="10" rx="2" className="fill-accent" transform="rotate(-24 8.5 38)" />
              </g>

              {/* right hand (mirrored) */}
              <g transform="scale(-1,1) translate(-64,0)">
                <g className="hand right">
                  <rect x="12" y="20" width="3.6" height="16" rx="1.8" className="fill-accent" fillOpacity="0.55" />
                  <rect x="16.6" y="16" width="3.6" height="20" rx="1.8" className="fill-accent" fillOpacity="0.55" />
                  <rect x="21.2" y="18" width="3.6" height="18" rx="1.8" className="fill-accent" fillOpacity="0.55" />
                  <rect x="25.8" y="22" width="3.6" height="14" rx="1.8" className="fill-accent" fillOpacity="0.55" />
                  <rect x="11" y="32" width="19" height="15" rx="7" className="fill-accent" fillOpacity="0.55" />
                  <rect x="6.5" y="33" width="4" height="10" rx="2" className="fill-accent" fillOpacity="0.55" transform="rotate(-24 8.5 38)" />
                </g>
              </g>
            </svg>
          </div>
        </div>

        <div className="flex flex-col items-center text-center">
          <h2 id="splash-motto" className="motto">Share. See. Connect.</h2>
          <p className="motto-sub">Bridging communication between speech and signing.</p>

          <button
            onClick={onClose}
            className="get-started pulse mt-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            ref={startRef}
            aria-label="Get started with SignBridge"
          >
            Get Started
          </button>
        </div>

      </div>
    </div>
  )
}
