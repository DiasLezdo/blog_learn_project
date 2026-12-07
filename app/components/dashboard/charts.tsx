"use client";
import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";
import type { DayDatum, MonthDatum, ViewsByPostDatum } from "./data";

const ACCENT = "rgb(var(--c-accent))";
const EDGE = "rgb(var(--c-edge))";
const MUTED = "rgb(var(--c-fg-muted))";

const axisProps = {
  tick: { fill: MUTED, fontSize: 11 },
  axisLine: false as const,
  tickLine: false as const,
};

interface TooltipItem {
  dataKey?: string | number;
  name?: string | number;
  value?: number | string;
  color?: string;
  fill?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipItem[];
  label?: string | number;
  formatter?: (value: number | string | undefined) => string;
}

function ChartTooltip({ active, payload, label, formatter }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-edge bg-surface px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-medium text-fg">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center gap-2 text-fg-muted">
          <span className="inline-block h-2 w-2 rounded-full" style={{ background: p.color || p.fill }} aria-hidden />
          <span className="capitalize">{p.name ?? p.dataKey}</span>
          <span className="ml-auto font-medium tabular-nums text-fg">{formatter ? formatter(p.value) : p.value}</span>
        </p>
      ))}
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center">
      <BarChart3 className="mb-2 h-6 w-6 text-fg-subtle" aria-hidden />
      <p className="text-sm text-fg-muted">{message}</p>
    </div>
  );
}

function Frame({ title, summary, children, height = 260 }: { title: string; summary: string; children: React.ReactNode; height?: number }) {
  return (
    <figure aria-label={title} className="w-full">
      <figcaption className="sr-only">
        {title}. {summary}
      </figcaption>
      <div style={{ height }} className="w-full">
        {children}
      </div>
    </figure>
  );
}

export function ViewsByPostBarChart({ data }: { data: ViewsByPostDatum[] }) {
  if (!data.length) return <EmptyChart message="No views yet. Views appear once readers open your stories." />;
  const top = data[0];
  return (
    <Frame title="Views and reads by story" summary={`Top story “${top.name}” with ${top.views} views and ${top.reads} reads.`} height={Math.max(220, data.length * 36)}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 4 }} barCategoryGap={8}>
          <CartesianGrid horizontal={false} stroke={EDGE} strokeDasharray="3 3" />
          <XAxis type="number" {...axisProps} allowDecimals={false} />
          <YAxis type="category" dataKey="name" width={150} {...axisProps} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgb(var(--c-raised))" }} />
          <Bar dataKey="views" name="Views" fill={ACCENT} radius={[0, 6, 6, 0]} />
          <Bar dataKey="reads" name="Reads" fill="rgb(var(--c-accent) / 0.4)" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Frame>
  );
}

export function PublishingActivityChart({ data }: { data: MonthDatum[] }) {
  const total = data.reduce((a, d) => a + d.posts, 0);
  if (!total) return <EmptyChart message="Nothing published in the last 12 months." />;
  return (
    <Frame title="Stories published per month" summary={`${total} stories in the last 12 months.`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={EDGE} strokeDasharray="3 3" />
          <XAxis dataKey="month" {...axisProps} interval="preserveStartEnd" />
          <YAxis {...axisProps} allowDecimals={false} />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgb(var(--c-raised))" }} />
          <Bar dataKey="posts" name="Stories" fill={ACCENT} radius={[6, 6, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </Frame>
  );
}

export function LikesOverTimeChart({ data }: { data: DayDatum[] }) {
  const total = data.reduce((a, d) => a + d.likes, 0);
  if (!total) return <EmptyChart message="No likes in the last 30 days." />;
  return (
    <Frame title="Likes per day, last 30 days" summary={`${total} likes in the last 30 days.`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="likesFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={ACCENT} stopOpacity={0.35} />
              <stop offset="100%" stopColor={ACCENT} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={EDGE} strokeDasharray="3 3" />
          <XAxis dataKey="day" {...axisProps} interval={Math.max(0, Math.floor(data.length / 6) - 1)} />
          <YAxis {...axisProps} allowDecimals={false} />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: EDGE }} />
          <Area type="monotone" dataKey="likes" name="Likes" stroke={ACCENT} strokeWidth={2} fill="url(#likesFill)" dot={false} activeDot={{ r: 4 }} />
        </AreaChart>
      </ResponsiveContainer>
    </Frame>
  );
}
