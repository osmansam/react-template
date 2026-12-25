import { Component, type PropsWithChildren } from "react";
interface Props extends PropsWithChildren {
  resetKey?: string;
  onError?: (event: { kind: "render" }) => void;
}
export class RuntimeErrorBoundary extends Component<
  Props,
  { failed: boolean; attempt: number }
> {
  state = { failed: false, attempt: 0 };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    try {
      this.props.onError?.({ kind: "render" });
    } catch {
      /* Reporting must not break recovery. */
    }
  }
  componentDidUpdate(previous: Props) {
    if (previous.resetKey !== this.props.resetKey && this.state.failed)
      this.retry();
  }
  retry = () =>
    this.setState((state) => ({ failed: false, attempt: state.attempt + 1 }));
  render() {
    if (this.state.failed)
      return (
        <div
          role="alert"
          className="my-1 rounded-xl border border-neutral-200 bg-white p-6 text-neutral-900 shadow-xs"
        >
          <h2 className="text-sm font-semibold">
            This content could not be displayed.
          </h2>
          <p className="mb-4 mt-1 text-sm text-neutral-500">
            Try again to reload this part of the page.
          </p>
          <button
            type="button"
            className="inline-flex h-8 items-center rounded-lg border border-neutral-200 bg-white px-3 text-sm font-medium transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
            onClick={this.retry}
          >
            Try again
          </button>
        </div>
      );
    return (
      <div key={this.state.attempt} className="contents">
        {this.props.children}
      </div>
    );
  }
}
