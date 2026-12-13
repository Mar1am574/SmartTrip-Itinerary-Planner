import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("Workspace error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="error-screen">
          <h1>Something went wrong</h1>
          <p>Your saved trip data is kept in this browser.</p>
          <button onClick={() => window.location.reload()}>
            Reload workspace
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}
