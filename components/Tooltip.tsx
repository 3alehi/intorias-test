"use client";
import React, { useEffect, useRef, useState } from "react";

interface TooltipProps {
  message: string;
  onClose: () => void;
  anchorEl: HTMLElement | null;
}

const Tooltip: React.FC<TooltipProps> = ({ message, onClose, anchorEl }) => {
  const [position, setPosition] = useState<{
    top: number;
    left: number;
    placement: "bottom" | "right" | "left" | "top";
  }>({ top: 0, left: 0, placement: "bottom" });
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (anchorEl && tooltipRef.current) {
      const rect = anchorEl.getBoundingClientRect();
      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      const tooltipWidth = tooltipRect.width;
      const tooltipHeight = tooltipRect.height;
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      const padding = 10;

      const fitsWithin = (top: number, left: number) => {
        return (
          top >= padding &&
          left >= padding &&
          top + tooltipHeight <= windowHeight - padding &&
          left + tooltipWidth <= windowWidth - padding
        );
      };

      // Calculate candidate positions
      const candidates: Array<{
        top: number;
        left: number;
        placement: "bottom" | "right" | "left" | "top";
      }> = [
        {
          placement: "bottom",
          top: rect.bottom + window.scrollY + 10,
          left:
            rect.left + window.scrollX + rect.width / 2 - tooltipWidth / 2,
        },
        {
          placement: "right",
          top:
            rect.top + window.scrollY + rect.height / 2 - tooltipHeight / 2,
          left: rect.right + window.scrollX + 10,
        },
        {
          placement: "left",
          top:
            rect.top + window.scrollY + rect.height / 2 - tooltipHeight / 2,
          left: rect.left + window.scrollX - tooltipWidth - 10,
        },
        {
          placement: "top",
          top: rect.top + window.scrollY - tooltipHeight - 10,
          left:
            rect.left + window.scrollX + rect.width / 2 - tooltipWidth / 2,
        },
      ];

      // Pick the first that fits fully based on priority: bottom, right, left, top
      let chosen = candidates.find((c) => fitsWithin(c.top, c.left));

      // If none fits, fallback to bottom and clamp into viewport
      if (!chosen) {
        const bottom = candidates[0];
        let { top, left } = bottom;
        // Clamp into viewport with padding
        top = Math.min(
          Math.max(top, padding),
          windowHeight - tooltipHeight - padding
        );
        left = Math.min(
          Math.max(left, padding),
          windowWidth - tooltipWidth - padding
        );
        chosen = { ...bottom, top, left };
      }

      setPosition(chosen);
    }

    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose, anchorEl]);

  return (
    <div
      ref={tooltipRef}
      className="absolute bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg z-50 animate-fadeIn"
      style={{
        top: `${position.top}px`,
        left: `${position.left}px`,
        minWidth: "120px",
        maxWidth: "200px",
        textAlign: "center",
      }}
    >
      {message}
      <div
        className={`absolute w-0 h-0 border-transparent z-50
          ${
            position.placement === "bottom"
              ? "-top-2 left-1/2 -translate-x-1/2 border-l-8 border-r-8 border-b-8 border-b-gray-800"
              : position.placement === "top"
              ? "-bottom-2 left-1/2 -translate-x-1/2 border-l-8 border-r-8 border-t-8 border-t-gray-800"
              : position.placement === "right"
              ? "top-1/2 -left-2 -translate-y-1/2 border-t-8 border-b-8 border-r-8 border-r-gray-800"
              : "top-1/2 -right-2 -translate-y-1/2 border-t-8 border-b-8 border-l-8 border-l-gray-800"
          }`}
      />
    </div>
  );
};

export default Tooltip;