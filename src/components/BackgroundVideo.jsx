export default function BackgroundVideo() {
  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {/* Warm Architectural Graphite atmospheric gradient matching the central token system */}
      <div
        className="w-full h-full"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 20% 10%, rgba(185, 120, 88, 0.10) 0%, transparent 60%), radial-gradient(ellipse 70% 55% at 85% 20%, rgba(113, 152, 137, 0.08) 0%, transparent 55%), radial-gradient(ellipse 75% 60% at 50% 95%, rgba(136, 84, 63, 0.09) 0%, transparent 60%), var(--aac-bg, #242521)",
        }}
      />
    </div>
  );
}
