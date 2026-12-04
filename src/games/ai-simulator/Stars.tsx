export function Stars({ filled = 0, label }: { filled?: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
      <span className="inline-flex gap-1" aria-hidden>
        {[0, 1, 2].map((index) => (
          <svg
            key={index}
            viewBox="0 0 20 20"
            className={`size-4 ${index < filled ? "text-primary" : "text-border"}`}
            fill="currentColor"
          >
            <path d="M10 1.8 12.4 7l5.6.5-4.2 3.7 1.3 5.5L10 13.8 4.9 16.7 6.2 11.2 2 7.5 7.6 7 10 1.8Z" />
          </svg>
        ))}
      </span>
      <span>{label}</span>
    </span>
  );
}
