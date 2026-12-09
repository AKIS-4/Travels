import type { ReactNode } from "react";

type Props = {
  header: ReactNode;
  sidebar: ReactNode;
  children: ReactNode;
};

export default function EnquiryDetailLayout({
  header,
  sidebar,
  children,
}: Props) {
  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-5 overflow-hidden">
      <div className="shrink-0">{header}</div>
      <div className="grid min-h-0 flex-1 items-stretch gap-5 lg:grid-cols-[minmax(0,1fr)_22.5rem]">
        <div className="min-h-0 min-w-0 space-y-5 overflow-x-hidden overflow-y-auto">
          {children}
        </div>
        <aside className="flex min-h-0 min-w-0 flex-col">
          {sidebar}
        </aside>
      </div>
    </div>
  );
}
