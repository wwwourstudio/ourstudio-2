type ChangeOption = {
  title: string
  summary: string
  swatch?: string
}

type ChangeABCardProps = {
  selected: 'A' | 'B'
  a: ChangeOption
  b: ChangeOption
  onSelect: (choice: 'A' | 'B') => void
  onPreview?: (choice: 'A' | 'B' | null) => void
}

export function ChangeABCard({ selected, a, b, onSelect, onPreview }: ChangeABCardProps) {
  const renderOption = (choice: 'A' | 'B', opt: ChangeOption) => {
    const active = selected === choice
    return (
      <button
        key={choice}
        type="button"
        onClick={() => {
          onPreview?.(null)
          onSelect(choice)
        }}
        onMouseEnter={() => onPreview?.(choice)}
        onMouseLeave={() => onPreview?.(null)}
        onFocus={() => onPreview?.(choice)}
        onBlur={() => onPreview?.(null)}
        aria-pressed={active}
        className={`group flex min-w-0 flex-col justify-between gap-2 rounded-xl border p-2.5 text-left transition-colors ${
          active
            ? 'border-white/50 bg-white/[0.08]'
            : 'border-white/[0.08] bg-shell/80 hover:border-white/25 hover:bg-white/[0.05]'
        }`}
      >
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-1.5">
            <span
              className={`inline-flex h-4.5 min-w-4.5 items-center justify-center rounded px-1 text-[10px] font-bold ${
                active ? 'bg-[#e6f66a] text-black' : 'bg-white/[0.1] text-white/80'
              }`}
            >
              {choice}
            </span>
            {opt.swatch && (
              <span
                aria-hidden="true"
                className="size-3.5 shrink-0 rounded-full ring-1 ring-white/25"
                style={{ backgroundColor: opt.swatch }}
              />
            )}
          </div>
          <div className="truncate text-[11px] font-semibold text-white">{opt.title}</div>
          <div className="line-clamp-2 text-[10px] leading-snug text-muted/75">{opt.summary}</div>
        </div>
        <span
          className={`inline-flex h-6 w-full items-center justify-center rounded-md text-[10px] font-semibold transition-colors ${
            active
              ? 'bg-[#e6f66a] text-black'
              : 'bg-white/[0.07] text-white/85 group-hover:bg-white group-hover:text-black'
          }`}
        >
          {active ? `Active ${choice}` : `Use ${choice}`}
        </span>
      </button>
    )
  }

  return (
    <div
      className="mt-2.5 space-y-1.5 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-2"
      onMouseLeave={() => onPreview?.(null)}
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {renderOption('A', a)}
        {renderOption('B', b)}
      </div>
      {onPreview && (
        <div className="px-0.5 text-[10px] text-muted/55">Hover an option to live-preview before switching</div>
      )}
    </div>
  )
}
