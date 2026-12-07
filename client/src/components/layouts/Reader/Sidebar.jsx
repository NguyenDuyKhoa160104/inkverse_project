const ReaderSidebar = () => {
  return (
    <aside className="w-56 shrink-0 bg-gray-50 border-r border-gray-200 p-4 space-y-6">
      <div>
        <h3 className="text-xs font-semibold uppercase text-gray-400 mb-2">Categories</h3>
        <ul className="space-y-1">
          {['Fantasy', 'Romance', 'Thriller', 'Sci-Fi'].map((genre) => (
            <li key={genre}>
              <a
                href={`/reader/explore?genre=${genre.toLowerCase()}`}
                className="block text-sm text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded px-2 py-1 transition-colors"
              >
                {genre}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="text-xs font-semibold uppercase text-gray-400 mb-2">Trending</h3>
        <p className="text-xs text-gray-400">Top stories will appear here.</p>
      </div>
    </aside>
  )
}

export default ReaderSidebar
