export function ChatBackground() {
  return (
    <div
      aria-hidden="true"
      className="animate-bg-fade pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <img
        src="/coastal_village_afternoon.webp"
        alt=""
        className="chat-bg-light h-full w-full object-cover object-center"
      />
      <img
        src="/coastal_village_night.webp"
        alt=""
        className="chat-bg-dark h-full w-full object-cover object-center"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.08) 0%, transparent 35%, color-mix(in srgb, var(--background) 78%, transparent) 78%, var(--background) 96%)",
        }}
      />
    </div>
  );
}
