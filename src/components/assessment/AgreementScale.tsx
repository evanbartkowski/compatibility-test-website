"use client";

import React from "react";

interface ScaleLevel {
  label: string;
  color: string;
  borderColor: string;
  bgColor: string;
  activeBg: string;
  activeText: string;
}

const SCALE_LEVELS_7: ScaleLevel[] = [
  {
    label: "Strongly disagree",
    color: "#e11d48",
    borderColor: "rgba(225, 29, 72, 0.45)",
    bgColor: "rgba(225, 29, 72, 0.08)",
    activeBg: "#be123c",
    activeText: "#ffffff",
  },
  {
    label: "Disagree",
    color: "#ea580c",
    borderColor: "rgba(234, 88, 12, 0.45)",
    bgColor: "rgba(234, 88, 12, 0.08)",
    activeBg: "#c2410c",
    activeText: "#ffffff",
  },
  {
    label: "Somewhat disagree",
    color: "#d97706",
    borderColor: "rgba(217, 119, 6, 0.45)",
    bgColor: "rgba(245, 158, 11, 0.08)",
    activeBg: "#f59e0b",
    activeText: "#18181b",
  },
  {
    label: "Neither agree nor disagree",
    color: "#7c3aed",
    borderColor: "rgba(124, 58, 237, 0.45)",
    bgColor: "rgba(124, 58, 237, 0.08)",
    activeBg: "#6d28d9",
    activeText: "#ffffff",
  },
  {
    label: "Somewhat agree",
    color: "#0284c7",
    borderColor: "rgba(2, 132, 199, 0.45)",
    bgColor: "rgba(2, 132, 199, 0.08)",
    activeBg: "#0369a1",
    activeText: "#ffffff",
  },
  {
    label: "Agree",
    color: "#0d9488",
    borderColor: "rgba(13, 148, 136, 0.45)",
    bgColor: "rgba(13, 148, 136, 0.08)",
    activeBg: "#0f766e",
    activeText: "#ffffff",
  },
  {
    label: "Strongly agree",
    color: "#16a34a",
    borderColor: "rgba(22, 163, 74, 0.45)",
    bgColor: "rgba(22, 163, 74, 0.08)",
    activeBg: "#15803d",
    activeText: "#ffffff",
  },
];

const SCALE_LEVELS_5: ScaleLevel[] = [
  {
    label: "Strongly disagree",
    color: "#e11d48",
    borderColor: "rgba(225, 29, 72, 0.45)",
    bgColor: "rgba(225, 29, 72, 0.08)",
    activeBg: "#be123c",
    activeText: "#ffffff",
  },
  {
    label: "Disagree",
    color: "#ea580c",
    borderColor: "rgba(234, 88, 12, 0.45)",
    bgColor: "rgba(234, 88, 12, 0.08)",
    activeBg: "#c2410c",
    activeText: "#ffffff",
  },
  {
    label: "Neutral",
    color: "#7c3aed",
    borderColor: "rgba(124, 58, 237, 0.45)",
    bgColor: "rgba(124, 58, 237, 0.08)",
    activeBg: "#6d28d9",
    activeText: "#ffffff",
  },
  {
    label: "Agree",
    color: "#0284c7",
    borderColor: "rgba(2, 132, 199, 0.45)",
    bgColor: "rgba(2, 132, 199, 0.08)",
    activeBg: "#0369a1",
    activeText: "#ffffff",
  },
  {
    label: "Strongly agree",
    color: "#16a34a",
    borderColor: "rgba(22, 163, 74, 0.45)",
    bgColor: "rgba(22, 163, 74, 0.08)",
    activeBg: "#15803d",
    activeText: "#ffffff",
  },
];

export interface AgreementScaleProps {
  questionId: string;
  value?: string | number | string[];
  onChange: (value: number) => void;
  scalePoints?: 5 | 7;
  minLabel?: string;
  midLabel?: string;
  maxLabel?: string;
}

export function AgreementScale({
  questionId,
  value,
  onChange,
  scalePoints = 7,
  minLabel,
  midLabel,
  maxLabel,
}: AgreementScaleProps) {
  const selected = typeof value === "number" ? value : undefined;
  const baseLevels = scalePoints === 5 ? SCALE_LEVELS_5 : SCALE_LEVELS_7;
  
  const levels = React.useMemo(() => {
    return baseLevels.map((lvl, idx) => {
      if (idx === 0 && minLabel) {
        return { ...lvl, label: minLabel };
      }
      if (idx === baseLevels.length - 1 && maxLabel) {
        return { ...lvl, label: maxLabel };
      }
      if (idx === Math.floor(baseLevels.length / 2) && midLabel) {
        return { ...lvl, label: midLabel };
      }
      return lvl;
    });
  }, [baseLevels, minLabel, midLabel, maxLabel]);

  const keyPattern = scalePoints === 5 ? /^[1-5]$/ : /^[1-7]$/;

  return (
    <fieldset
      className="agreement-scale"
      onKeyDown={(event) => {
        if (
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          !keyPattern.test(event.key)
        )
          return;
        event.preventDefault();
        onChange(Number(event.key));
        event.currentTarget
          .querySelector<HTMLInputElement>(`input[value="${event.key}"]`)
          ?.focus();
      }}
    >
      <legend className="sr-only">How much do you agree?</legend>
      <div className="agreement-options">
        {levels.map((level, index) => {
          const isSelected = selected === index + 1;
          return (
            <label
              key={level.label + index}
              className="agreement-option"
              data-selected={isSelected}
              data-value={index + 1}
              title={level.label}
            >
              <input
                type="radio"
                name={`agreement-${questionId}`}
                value={index + 1}
                checked={isSelected}
                onChange={() => onChange(index + 1)}
                aria-label={level.label}
              />
              <span
                className="agreement-choice"
                style={{
                  borderColor: isSelected
                    ? level.color
                    : level.borderColor,
                  backgroundColor: isSelected
                    ? level.activeBg
                    : level.bgColor,
                  color: isSelected
                    ? level.activeText
                    : "var(--ink-primary)",
                  boxShadow: isSelected
                    ? `0 0 16px ${level.color}40`
                    : "none",
                }}
              >
                <span className="agreement-label">{level.label}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
