const NF = new Intl.NumberFormat('es-ES', { useGrouping: 'always', maximumFractionDigits: 2 } as Intl.NumberFormatOptions)
/** es-ES with thousands separator also for 4-digit numbers (4.237, not 4237). */
export const fmtN = (n: number) => NF.format(n)
