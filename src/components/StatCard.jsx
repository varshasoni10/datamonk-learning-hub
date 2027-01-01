// Minimal flat metric primitive aligned with the monochrome #FAFAFA / #E5E5E5 system.
export default function StatCard({ label, value, helperText }) {
  return (
    <div className="rounded-md border border-[#E5E5E5] bg-white p-4">
      <p className="text-[11.5px] font-medium text-[#666666]">{label}</p>
      <p className="font-mono tabular-nums mt-1 text-[20px] font-semibold tracking-[-0.02em] text-[#0A0A0A]">
        {value}
      </p>
      {helperText && (
        <p className="mt-1 truncate text-[11.5px] text-[#666666]">{helperText}</p>
      )}
    </div>
  )
}
