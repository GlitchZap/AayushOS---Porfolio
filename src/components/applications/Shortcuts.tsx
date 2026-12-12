import { keyLabel } from '../../hooks/useSystem'

const rows: [string, string][] = [
  [keyLabel('cmd', 'K'), 'Search everything (Spotlight)'],
  [keyLabel('alt', 'W'), 'Close the front window'],
  [keyLabel('alt', 'M'), 'Minimize the front window'],
  [keyLabel('alt', '↵'), 'Maximize or restore the front window'],
  [keyLabel('alt', '/'), 'Show this list'],
  ['Esc', 'Close Spotlight, menus, or Control Center'],
  ['Arrow keys', 'Move between desktop icons and menu items'],
  ['Enter', 'Open the selected icon or result'],
  ['Double-click title bar', 'Maximize or restore a window'],
  ['Tab (Terminal)', 'Complete a command'],
  ['↑ ↓ (Terminal)', 'Browse command history'],
]

export default function Shortcuts() {
  return (
    <div className="scroll-area h-full p-5">
      <p className="mb-4 text-sm text-ink-2">Option and Alt combinations are used so they never clash with your browser’s own shortcuts.</p>
      <dl className="divide-y divide-line">
        {rows.map(([k, d]) => (
          <div key={k} className="flex items-center justify-between gap-4 py-2">
            <dt className="text-sm text-ink-2">{d}</dt>
            <dd>
              <kbd className="rounded-[5px] border border-line-strong bg-fill px-1.5 py-0.5 font-sans text-xs font-semibold whitespace-nowrap">{k}</kbd>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
