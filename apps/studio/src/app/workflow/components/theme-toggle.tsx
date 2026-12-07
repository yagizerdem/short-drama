"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { MoonIcon, SunIcon } from "lucide-react";

import { Button } from "@short-drama/shadcnui/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@short-drama/shadcnui/components/ui/tooltip";
import { useTheme } from "@/providers/theme-provider";

gsap.registerPlugin(useGSAP);

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [isDark, setIsDark] = useState<boolean | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const sunRef = useRef<SVGSVGElement>(null);
  const moonRef = useRef<SVGSVGElement>(null);
  const previous = useRef<boolean | null>(null);

  useEffect(() => {
    setIsDark(
      theme === "dark" ||
        (theme === "system" &&
          window.matchMedia("(prefers-color-scheme: dark)").matches),
    );
  }, [theme]);

  useGSAP(
    () => {
      if (isDark === null) return;
      const show = isDark ? moonRef.current : sunRef.current;
      const hide = isDark ? sunRef.current : moonRef.current;

      if (previous.current === null) {
        gsap.set(show, { opacity: 1, scale: 1, rotate: 0 });
        gsap.set(hide, { opacity: 0, scale: 0, rotate: 90 });
      } else if (previous.current !== isDark) {
        gsap
          .timeline({ defaults: { overwrite: true } })
          .to(hide, {
            opacity: 0,
            scale: 0,
            rotate: -90,
            duration: 0.25,
            ease: "power2.in",
          })
          .fromTo(
            show,
            { opacity: 0, scale: 0, rotate: 90 },
            {
              opacity: 1,
              scale: 1,
              rotate: 0,
              duration: 0.4,
              ease: "back.out(2)",
            },
            "-=0.1",
          );
      }
      previous.current = isDark;
    },
    { dependencies: [isDark], scope: buttonRef },
  );

  const label = isDark ? "Switch to light theme" : "Switch to dark theme";

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            ref={buttonRef}
            size="icon"
            variant="ghost"
            aria-label={label}
            className="relative"
            onClick={() => setTheme(isDark ? "light" : "dark")}
          />
        }
      >
        <SunIcon ref={sunRef} className="absolute opacity-0" />
        <MoonIcon ref={moonRef} className="absolute opacity-0" />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
