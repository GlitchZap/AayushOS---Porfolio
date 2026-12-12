import { Component, type ReactNode } from 'react'

/** Keeps one broken app from taking the whole desktop down. */
export class ErrorBoundary extends Component<{ label: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    console.error(`${this.props.label} failed to render`, error)
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="grid h-full place-items-center p-6 text-center">
        <div className="max-w-xs space-y-2">
          <p className="text-sm font-semibold">{this.props.label} could not open</p>
          <p className="text-xs text-ink-2">Reload the page to try again. If it keeps happening, the Recruiter View has the same content on one page.</p>
          <button type="button" onClick={() => location.reload()} className="mt-1 rounded-control bg-fill-2 px-3 py-1.5 text-xs font-medium">
            Reload
          </button>
        </div>
      </div>
    )
  }
}
