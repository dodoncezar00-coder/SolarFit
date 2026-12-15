import type { ReactNode } from 'react'

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-[1500px] px-5 sm:px-8 ${className}`}>{children}</div>
}
