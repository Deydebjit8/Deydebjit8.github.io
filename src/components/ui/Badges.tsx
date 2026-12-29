import { SkillLogo } from './SkillLogo'

/** A wrapping row of named tools, each in a small frame with its logo when it has one. */
export function Badges({ items, label }: { items: readonly string[]; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item} className="flex items-center gap-1.5 rounded-[0.55rem] border border-line-2 px-2.5 py-1 text-[0.86rem] text-fg-2">
          <SkillLogo name={item} className="h-3.5 w-3.5" />
          {item}
        </li>
      ))}
    </ul>
  )
}
