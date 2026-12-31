/** Round button used inside the colourful preview apps. */
export const Btn = ({ children, onClick, color = '#fff', disabled, pressed }: { children: React.ReactNode; onClick: () => void; color?: string; disabled?: boolean; pressed?: boolean }) => (
  <button onClick={onClick} disabled={disabled} aria-pressed={pressed} className="min-h-11 rounded-full border-3 border-[#17203f] px-4 py-1.5 text-left leading-tight font-extrabold text-[#17203f] shadow-[0_3px_0_#17203f] transition-transform active:translate-y-0.5 active:shadow-none disabled:opacity-40" style={{ background: color }}>{children}</button>
);

/** One line under a scene that says what just happened. */
export const Note = ({ children, wrong }: { children: React.ReactNode; wrong?: boolean }) => <p className={`mt-3 leading-snug font-bold ${wrong ? 'text-artery' : ''}`}>{children}</p>;

export const Panel = ({ children, color = '#d9f5ea' }: { children: React.ReactNode; color?: string }) => <div className="rounded-2xl border-4 border-[#17203f] p-3 text-[#17203f]" style={{ background: color }}>{children}</div>;
