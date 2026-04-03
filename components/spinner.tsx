export function Spinner() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center gap-3">
      <div className="relative w-8 h-8">
        <div className="absolute inset-0 rounded-full border-2 border-gray-100" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-gray-400 animate-spin" />
      </div>
      <p className="text-xs text-gray-400 tracking-wide">Loading...</p>
    </div>
  )
}
