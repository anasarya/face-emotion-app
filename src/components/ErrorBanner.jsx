export default function ErrorBanner({ message }) {
  if (!message) return null
  return (
    <div className="w-full bg-red-900/40 border border-red-500/50 text-red-300 rounded-xl px-4 py-3 text-sm flex items-center gap-2">
      <span className="text-lg">⚠️</span>
      <span>{message}</span>
    </div>
  )
}
