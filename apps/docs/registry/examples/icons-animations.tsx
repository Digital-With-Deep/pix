import { LoaderCircleIcon, RadioIcon, HeartIcon, ArrowDownToLineIcon, BellIcon, ArrowRightIcon, CircleCheckIcon, AgentIcon, type IconAnimation } from "@pix-ui/icons";

// Every animation on a loop, so you can watch them side by side.
// In an app, bounce, wiggle and nudge default to hover, and pop and draw to once.
const DEMOS = [
  { animation: "spin", Icon: LoaderCircleIcon },
  { animation: "pulse", Icon: RadioIcon },
  { animation: "beat", Icon: HeartIcon },
  { animation: "bounce", Icon: ArrowDownToLineIcon },
  { animation: "wiggle", Icon: BellIcon },
  { animation: "nudge", Icon: ArrowRightIcon },
  { animation: "pop", Icon: CircleCheckIcon, duration: 1400 },
  { animation: "draw", Icon: AgentIcon, duration: 1100 },
] as const;

export default function Example() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(96px, 1fr))", gap: 16, width: "100%", maxWidth: 640 }}>
      {DEMOS.map(({ animation, Icon, ...rest }) => (
        <div key={animation} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: "16px 8px", border: "1px solid var(--border, #e4e4e7)", borderRadius: 8 }}>
          <Icon size={28} animation={animation as IconAnimation} trigger="loop" {...rest} />
          <code style={{ font: "500 12px var(--font-mono, ui-monospace, monospace)", color: "var(--fg2, #57534e)" }}>{animation}</code>
        </div>
      ))}
    </div>
  );
}
