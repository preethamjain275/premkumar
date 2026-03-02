import { useCallback, useEffect, useState } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import { useTheme } from "@/contexts/ThemeContext";

export function ParticleBackground() {
    const [init, setInit] = useState(false);
    const { resolvedTheme } = useTheme();

    useEffect(() => {
        initParticlesEngine(async (engine) => {
            await loadSlim(engine);
        }).then(() => {
            setInit(true);
        });
    }, []);

    const getParticleCount = () => {
        if (typeof window === "undefined") return 400;
        if (window.innerWidth < 768) return 200;
        if (window.innerWidth < 1024) return 400;
        return 900;
    };

    const isDark = resolvedTheme === "dark";

    if (!init) return null;

    return (
        <Particles
            id="tsparticles"
            key={resolvedTheme}
            style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                zIndex: 0,
                pointerEvents: "none",
            }}
            options={{
                background: {
                    color: { value: isDark ? "#080c1a" : "#f4f7ff" },
                },
                fpsLimit: 60,
                particles: {
                    number: {
                        value: getParticleCount(),
                        density: { enable: true, width: 800, height: 800 },
                    },
                    color: {
                        value: isDark
                            ? ["#4f8ef7", "#a78bfa", "#38bdf8", "#ffffff"]
                            : ["#2563eb", "#7c3aed", "#0ea5e9", "#6366f1"],
                    },
                    opacity: {
                        value: isDark ? { min: 0.2, max: 0.6 } : { min: 0.1, max: 0.4 },
                    },
                    size: {
                        value: { min: 1, max: 2.5 },
                    },
                    move: {
                        enable: true,
                        speed: 0.4,
                        random: true,
                        direction: "none",
                        outModes: { default: "bounce" },
                        attract: { enable: false },
                    },
                    links: {
                        enable: false,
                    },
                },
                interactivity: {
                    events: {
                        onHover: {
                            enable: true,
                            mode: "repulse",
                        },
                        onClick: {
                            enable: true,
                            mode: "push",
                        },
                        resize: { enable: true },
                    },
                    modes: {
                        repulse: {
                            distance: 150,
                            duration: 0.4,
                            speed: 8,
                            factor: 100,
                            maxSpeed: 50,
                            easing: "ease-out-quad",
                        },
                        push: {
                            quantity: 15,
                        },
                    },
                },
                detectRetina: true,
            }}
        />
    );
}
