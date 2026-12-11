import { Component, type ReactNode } from 'react';

interface State { error: Error | null }

/** Keeps a rendering error in one section from blanking the whole site. */
export class ErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, State> {
  state: State = { error: null };
  static getDerivedStateFromError(error: Error): State {
    return { error };
  }
  componentDidCatch(error: Error) {
    console.error('[A.S.I PRIME] render error:', error);
  }
  render() {
    return this.state.error ? this.props.fallback : this.props.children;
  }
}
