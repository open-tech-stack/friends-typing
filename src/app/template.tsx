/** Transition d'entrée entre pages : CSS pur, très courte (n'attend jamais le JavaScript). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>
}
