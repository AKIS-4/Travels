"use client";

import * as React from "react";
import { DayPicker } from "react-day-picker";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-4 bg-white", className)}
      classNames={{
        months:        "flex flex-col sm:flex-row gap-4",
        month:         "space-y-3",
        month_caption: "flex justify-center pt-1 relative items-center px-8",
        caption_label: "text-sm font-semibold text-slate-900",
        nav:           "flex items-center justify-between",
        button_previous: cn(
          "absolute left-1 h-7 w-7 bg-transparent hover:bg-slate-100",
          "rounded-md flex items-center justify-center transition-colors text-slate-600"
        ),
        button_next: cn(
          "absolute right-1 h-7 w-7 bg-transparent hover:bg-slate-100",
          "rounded-md flex items-center justify-center transition-colors text-slate-600"
        ),
        month_grid: "w-full border-collapse",
        weekdays:   "flex mb-1",
        weekday:    "text-slate-500 w-9 text-[0.75rem] font-medium text-center",
        week:       "flex w-full mt-1",
        day:        cn(
          "relative p-0 text-center",
          "focus-within:relative focus-within:z-20",
          "[&:has([aria-selected])]:bg-emerald-50",
          "first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md"
        ),
        day_button: cn(
          "h-9 w-9 p-0 font-normal text-sm text-slate-900 rounded-md",
          "hover:bg-slate-100 hover:text-slate-900",
          "transition-colors cursor-pointer"
        ),
        range_start:   "[&>button]:bg-emerald-700 [&>button]:text-white [&>button]:hover:bg-emerald-800",
        range_end:     "[&>button]:bg-emerald-700 [&>button]:text-white [&>button]:hover:bg-emerald-800",
        selected:      "[&>button]:bg-emerald-700 [&>button]:text-white [&>button]:hover:bg-emerald-800 [&>button]:hover:text-white",
        today:         "[&>button]:border [&>button]:border-emerald-500 [&>button]:font-semibold [&>button]:text-emerald-700",
        outside:       "[&>button]:text-slate-300",
        disabled:      "[&>button]:text-slate-300 [&>button]:opacity-40 [&>button]:cursor-not-allowed",
        range_middle:  "aria-selected:[&>button]:bg-emerald-50 aria-selected:[&>button]:text-emerald-900 aria-selected:[&>button]:rounded-none",
        hidden:        "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === "left" ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          ),
      }}
      {...props}
    />
  );
}

Calendar.displayName = "Calendar";

export { Calendar };
