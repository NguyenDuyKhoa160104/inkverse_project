const ReviewNoteDialog = ({ title, reason, onClose }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
    onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}
  >
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-note-title"
      className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
    >
      <h2 id="review-note-title" className="text-lg font-bold text-slate-900">
        {title}
      </h2>
      <div className="mt-4 max-h-[60vh] overflow-y-auto rounded-xl border border-rose-100 bg-rose-50/70 p-4 text-sm leading-relaxed text-slate-700 whitespace-pre-wrap break-words">
        {reason?.trim() || 'Quản trị viên chưa cung cấp lý do từ chối.'}
      </div>
      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
        >
          Đóng cửa sổ
        </button>
      </div>
    </section>
  </div>
)

export default ReviewNoteDialog
