import { useEffect, useRef, useState } from "react";
import Gantt from "frappe-gantt";
import type { Task } from "frappe-gantt";
import "../../node_modules/frappe-gantt/dist/frappe-gantt.css";

type ViewMode = "Day" | "Week" | "Month";

interface GanttChartProps {
  tasks: Task[];
  viewMode?: ViewMode;
}

export default function GanttChart({ tasks, viewMode = "Week" }: GanttChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const ganttRef = useRef<Gantt | null>(null);

  useEffect(() => {
    if (!containerRef.current || tasks.length === 0) return;

    containerRef.current.innerHTML = "";
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    containerRef.current.appendChild(svg);

    ganttRef.current = new Gantt(svg, tasks, {
      view_mode: viewMode,
      date_format: "YYYY-MM-DD",
      language: "pt",
      bar_height: 24,
      bar_corner_radius: 4,
      padding: 18,
      on_click: undefined,
      on_date_change: undefined,
      on_progress_change: undefined,
      custom_popup_html: (task: Task) => {
        const progress = Math.round(task.progress * 100);
        return `
          <div style="padding:8px 12px;font-size:13px;min-width:180px;">
            <strong>${task.name}</strong><br/>
            <span style="color:#888;">Inicio:</span> ${task.start}<br/>
            <span style="color:#888;">Fim:</span> ${task.end}<br/>
            <span style="color:#888;">Progresso:</span> ${progress}%
          </div>
        `;
      },
    });

    return () => {
      ganttRef.current = null;
    };
  }, [tasks]);

  useEffect(() => {
    if (ganttRef.current) {
      ganttRef.current.change_view_mode(viewMode);
    }
  }, [viewMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const disableDrag = (e: MouseEvent) => {
      const target = e.target as Element;
      if (
        target.closest(".bar-wrapper") ||
        target.closest(".handle-group")
      ) {
        e.stopPropagation();
        e.preventDefault();
      }
    };

    container.addEventListener("mousedown", disableDrag, true);
    return () => container.removeEventListener("mousedown", disableDrag, true);
  }, [tasks]);

  return (
    <div ref={containerRef} className="gantt-container overflow-x-auto" />
  );
}

export type { ViewMode };
