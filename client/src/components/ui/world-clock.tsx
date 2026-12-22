import { useEffect, useRef, useState } from "react";

interface ClockLocation {
  label: string;
  city: string;
  region: string;
  timezone: string;
  role: string;
  hours: string;
  address?: string;
}

const LOCATIONS: ClockLocation[] = [
  {
    label: "HQ — India",
    city: "UDAIPUR",
    region: "RAJASTHAN",
    timezone: "Asia/Kolkata",
    role: "Headquarters — product engineering & delivery.",
    address: "Aashirwad Nagar, G-Block, Udaipur, Rajasthan 313001",
    hours: "MON–SAT · 09:00–19:00 IST",
  },
  {
    label: "Regional — UAE",
    city: "DUBAI",
    region: "UNITED ARAB EMIRATES",
    timezone: "Asia/Dubai",
    role: "Client engagement & regional operations. Business Bay, Dubai, UAE.",
    hours: "MON–FRI · 09:00–18:00 GST",
  },
  {
    label: "Regional — US",
    city: "NEW YORK",
    region: "UNITED STATES",
    timezone: "America/New_York",
    role: "North America client support & partnerships. Eastern Time Zone.",
    hours: "MON–FRI · 09:00–18:00 EST",
  },
];

function AnalogClock({ timezone }: { timezone: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf: number;

    const draw = () => {
      const now = new Date(new Date().toLocaleString("en-US", { timeZone: timezone }));
      const W = canvas.width;
      const H = canvas.height;
      const cx = W / 2;
      const cy = H / 2;
      const r = Math.min(cx, cy) - 2;

      ctx.clearRect(0, 0, W, H);

      // Face
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(217,220,225,0.35)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Hour ticks
      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const inner = i % 3 === 0 ? r * 0.8 : r * 0.88;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
        ctx.strokeStyle = i % 3 === 0 ? "rgba(217,220,225,0.7)" : "rgba(217,220,225,0.35)";
        ctx.lineWidth = i % 3 === 0 ? 1.5 : 0.8;
        ctx.stroke();
      }

      const hours = now.getHours() % 12;
      const minutes = now.getMinutes();
      const seconds = now.getSeconds();

      const hourAngle = ((hours + minutes / 60) / 12) * Math.PI * 2 - Math.PI / 2;
      const minAngle = ((minutes + seconds / 60) / 60) * Math.PI * 2 - Math.PI / 2;
      const secAngle = (seconds / 60) * Math.PI * 2 - Math.PI / 2;

      // Hour hand
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(hourAngle) * r * 0.52, cy + Math.sin(hourAngle) * r * 0.52);
      ctx.strokeStyle = "#F5F5F7";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.stroke();

      // Minute hand
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(minAngle) * r * 0.72, cy + Math.sin(minAngle) * r * 0.72);
      ctx.strokeStyle = "#D9DCE1";
      ctx.lineWidth = 1.8;
      ctx.lineCap = "round";
      ctx.stroke();

      // Second hand
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(secAngle) * r * 0.15, cy - Math.sin(secAngle) * r * 0.15);
      ctx.lineTo(cx + Math.cos(secAngle) * r * 0.82, cy + Math.sin(secAngle) * r * 0.82);
      ctx.strokeStyle = "#71747C";
      ctx.lineWidth = 1;
      ctx.lineCap = "round";
      ctx.stroke();

      // Centre dot
      ctx.beginPath();
      ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = "#F5F5F7";
      ctx.fill();

      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [timezone]);

  return <canvas ref={canvasRef} width={80} height={80} className="shrink-0" />;
}

function DigitalTime({ timezone }: { timezone: string }) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => {
      setTime(
        new Date().toLocaleTimeString("en-GB", {
          timeZone: timezone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [timezone]);

  return (
    <span className="text-xs font-mono text-[#71747C] tabular-nums mt-1 block">{time}</span>
  );
}

export default function WorldClock() {
  return (
    <div className="grid sm:grid-cols-3 gap-4">
      {LOCATIONS.map((loc) => (
        <div
          key={loc.timezone}
          className="rounded-2xl border border-[rgba(217,220,225,0.16)] bg-[#101114]/90 p-5 flex flex-col gap-3 backdrop-blur-md"
        >
          {/* Top row: label + clock */}
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71747C] block mb-1">
                {loc.label}
              </span>
              <h4 className="text-lg font-bold text-[#F5F5F7] leading-tight">
                {loc.city},<br />
                <span className="text-sm font-semibold text-[#D9DCE1]">{loc.region}</span>
              </h4>
            </div>
            <div className="flex flex-col items-center shrink-0">
              <AnalogClock timezone={loc.timezone} />
              <DigitalTime timezone={loc.timezone} />
            </div>
          </div>

          {/* Description */}
          <p className="text-xs text-[#B4B7BE] leading-relaxed">
            {loc.role}
            {loc.address && (
              <><br /><span className="text-[#71747C]">{loc.address}</span></>
            )}
          </p>

          {/* Hours */}
          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#71747C] border-t border-[rgba(217,220,225,0.10)] pt-2.5 mt-auto">
            {loc.hours}
          </span>
        </div>
      ))}
    </div>
  );
}
