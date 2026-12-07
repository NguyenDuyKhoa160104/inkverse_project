const AdminFooter = () => {
  return (
    <footer className="px-6 py-4 border-t border-slate-200/70 bg-white/60 text-slate-400 text-xs flex flex-col sm:flex-row items-center justify-between gap-2">
      <span>&copy; {new Date().getFullYear()} InkVerse Admin Portal. All rights reserved.</span>
      <span>Telemetry Sentinel-AI v2.4</span>
    </footer>
  )
}

export default AdminFooter
