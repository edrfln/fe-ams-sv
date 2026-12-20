const base =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50'

const variants = {
  primary: 'bg-blue-700 text-white enabled:hover:bg-blue-800 [a&]:hover:bg-blue-800',
  secondary: 'border border-neutral-300 bg-white text-neutral-800 enabled:hover:bg-neutral-100 [a&]:hover:bg-neutral-100',
  danger: 'bg-red-700 text-white enabled:hover:bg-red-800',
}

export type ButtonVariant = keyof typeof variants

export function buttonStyles(variant: ButtonVariant = 'secondary') {
  return `${base} ${variants[variant]}`
}
