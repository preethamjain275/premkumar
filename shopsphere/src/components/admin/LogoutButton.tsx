import { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';

interface LogoutButtonProps {
    onLogout: () => Promise<void> | void;
    className?: string;
}

export function LogoutButton({ onLogout, className }: LogoutButtonProps) {
    const [clicked, setClicked] = useState(false);

    const handleClick = useCallback(async () => {
        if (clicked) return; // prevent double-click
        setClicked(true);
        // Wait for walk animation (800ms) then call logout
        await new Promise((res) => setTimeout(res, 820));
        await onLogout();
    }, [clicked, onLogout]);

    return (
        <button
            id="logoutBtn"
            onClick={handleClick}
            disabled={clicked}
            aria-label="Logout"
            className={cn(
                'logout-btn group',
                clicked && 'logout-btn--clicked',
                className
            )}
        >
            {/* Doorway background */}
            <svg className="logout-svg logout-doorway" viewBox="0 0 100 100" aria-hidden="true">
                <path d="M93.4 86.3H58.6c-1.9 0-3.4-1.5-3.4-3.4V17.1c0-1.9 1.5-3.4 3.4-3.4h34.8c1.9 0 3.4 1.5 3.4 3.4v65.8c0 1.9-1.5 3.4-3.4 3.4z" />
                <path
                    className="logout-bang"
                    d="M40.5 43.7L26.6 31.4l-2.5 6.7zM41.9 50.4l-19.5-4-1.4 6.3zM40 57.4l-17.7 3.9 3.9 5.7z"
                />
            </svg>

            {/* Walking figure */}
            <svg
                className={cn('logout-svg logout-figure', clicked && 'logout-figure--walk')}
                viewBox="0 0 100 100"
                aria-hidden="true"
            >
                <circle cx="52.1" cy="32.4" r="6.4" />
                <path d="M50.7 62.8c-1.2 2.5-3.6 5-7.2 4-3.2-.9-4.9-3.5-4-7.8.7-3.4 3.1-13.8 4.1-15.8 1.7-3.4 1.6-4.6 7-3.7 4.3.7 4.6 2.5 4.3 5.4-.4 3.7-2.8 15.1-4.2 17.9z" />
                <g className={cn('logout-arm1', clicked && 'logout-arm1--anim')}>
                    <path d="M55.5 56.5l-6-9.5c-1-1.5-.6-3.5.9-4.4 1.5-1 3.7-1.1 4.6.4l6.1 10c1 1.5.3 3.5-1.1 4.4-1.5.9-3.5.5-4.5-.9z" />
                </g>
                <g className={cn('logout-arm2', clicked && 'logout-arm2--anim')}>
                    <path d="M34.2 43.6L45 40.3c1.7-.6 3.5.3 4 2 .6 1.7-.3 4-2 4.5l-10.8 2.8c-1.7.6-3.5-.3-4-2-.6-1.6.3-3.4 2-4z" />
                </g>
                <g className={cn('logout-leg1', clicked && 'logout-leg1--anim')}>
                    <path d="M52.1 73.2s-7-5.7-7.9-6.5c-.9-.9-1.2-3.5-.1-4.9 1.1-1.4 3.8-1.9 5.2-.9l7.9 7c1.4 1.1 1.7 3.5.7 4.9-1.1 1.4-4.4 1.5-5.8.4z" />
                </g>
                <g className={cn('logout-leg2', clicked && 'logout-leg2--anim')}>
                    <path d="M37.8 72.7s1.3-10.2 1.6-11.4 2.4-2.8 4.1-2.6c1.7.2 3.6 2.3 3.4 4l-1.8 11.1c-.2 1.7-1.7 3.3-3.4 3.1-1.8-.2-4.1-2.4-3.9-4.2z" />
                </g>
            </svg>

            {/* Door front */}
            <svg className="logout-svg logout-door" viewBox="0 0 100 100" aria-hidden="true">
                <path d="M93.4 86.3H58.6c-1.9 0-3.4-1.5-3.4-3.4V17.1c0-1.9 1.5-3.4 3.4-3.4h34.8c1.9 0 3.4 1.5 3.4 3.4v65.8c0 1.9-1.5 3.4-3.4 3.4z" />
                <circle cx="66" cy="50" r="3.7" />
            </svg>

            <span className="logout-label">
                {clicked ? 'Leaving…' : 'Logout'}
            </span>

            <style>{`
        /* ── Base button ────────────────────────────── */
        .logout-btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          height: 40px;
          width: 130px;
          padding: 0 12px 0 14px;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          overflow: hidden;
          background: #ef4444;
          transition: background 0.25s, box-shadow 0.25s, transform 0.15s;
          flex-shrink: 0;
          box-shadow: 0 2px 8px rgba(239,68,68,0.30);
        }

        .logout-btn:hover:not(:disabled) {
          background: #dc2626;
          box-shadow: 0 4px 16px rgba(239,68,68,0.45);
          transform: translateY(-1px);
        }

        .logout-btn:active:not(:disabled) {
          transform: translateY(0px) scale(0.97);
        }

        .logout-btn:disabled {
          cursor: default;
        }

        /* Dark mode */
        :is(.dark) .logout-btn {
          background: #1e293b;
          box-shadow: 0 2px 8px rgba(0,0,0,0.4);
          border: 1px solid rgba(239,68,68,0.35);
        }
        :is(.dark) .logout-btn:hover:not(:disabled) {
          background: #274060;
          box-shadow: 0 4px 16px rgba(239,68,68,0.25);
          border-color: rgba(239,68,68,0.55);
        }

        /* ── Label ───────────────────────────────────── */
        .logout-label {
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.01em;
          color: #fff;
          position: relative;
          z-index: 2;
          user-select: none;
          white-space: nowrap;
          transition: opacity 0.2s;
        }
        :is(.dark) .logout-label {
          color: #ef4444;
        }

        /* ── SVG shared ──────────────────────────────── */
        .logout-svg {
          position: absolute;
          right: 6px;
          bottom: 4px;
          width: 34px;
          height: 34px;
          pointer-events: none;
          flex-shrink: 0;
        }

        /* ── Doorway (grey shell) ───────────────────── */
        .logout-doorway {
          fill: rgba(255,255,255,0.18);
          z-index: 1;
        }
        :is(.dark) .logout-doorway {
          fill: rgba(239,68,68,0.20);
        }

        /* bang lines inside door */
        .logout-bang {
          fill: rgba(255, 255, 255, 0.5);
        }
        :is(.dark) .logout-bang {
          fill: rgba(239, 68, 68, 0.5);
        }

        /* ── Figure ──────────────────────────────────── */
        .logout-figure {
          fill: #fff;
          z-index: 3;
          transform-origin: center bottom;
        }
        :is(.dark) .logout-figure {
          fill: #ef4444;
        }

        /* Walk animation */
        .logout-figure--walk {
          animation: logout-walk 0.82s cubic-bezier(0.4, 0, 0.8, 1) forwards;
        }

        @keyframes logout-walk {
          0%   { transform: translateX(0px);   opacity: 1; }
          60%  { transform: translateX(28px);  opacity: 1; }
          100% { transform: translateX(46px);  opacity: 0; }
        }

        /* Arm swing */
        .logout-arm1, .logout-arm2 {
          transform-origin: 50% 40%;
        }
        .logout-arm1--anim {
          animation: logout-arm-swing 0.3s ease-in-out 2 alternate;
        }
        .logout-arm2--anim {
          animation: logout-arm-swing 0.3s ease-in-out 2 alternate-reverse;
        }
        @keyframes logout-arm-swing {
          0%   { transform: rotate(0deg); }
          100% { transform: rotate(25deg); }
        }

        /* Leg swing */
        .logout-leg1, .logout-leg2 {
          transform-origin: 50% 70%;
        }
        .logout-leg1--anim {
          animation: logout-leg-swing 0.3s ease-in-out 2 alternate;
        }
        .logout-leg2--anim {
          animation: logout-leg-swing 0.3s ease-in-out 2 alternate-reverse;
        }
        @keyframes logout-leg-swing {
          0%   { transform: rotate(0deg); }
          100% { transform: rotate(20deg); }
        }

        /* ── Door (front — drawn last so it clips figure exit) ── */
        .logout-door {
          fill: rgba(255,255,255,0.28);
          z-index: 4;
          /* half-door open: clip left half so figure can walk through */
          clip-path: polygon(50% 0%, 100% 0%, 100% 100%, 50% 100%);
        }
        :is(.dark) .logout-door {
          fill: rgba(30,41,59,0.85);
        }
      `}</style>
        </button>
    );
}
