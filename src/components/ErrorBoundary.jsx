import React from 'react';
import { AlertOctagon, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error occurred.',
    };
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="ledger-card border-danger my-3 text-center py-4">
          <AlertOctagon size={36} className="text-danger mb-2" />
          <h5 className="fw-bold">Something went wrong in this module</h5>
          <p className="text-secondary small mb-3">{this.state.errorMessage}</p>
          <button
            type="button"
            onClick={this.handleReset}
            className="btn btn-sm btn-teal d-inline-flex align-items-center gap-1"
          >
            <RotateCcw size={14} />
            <span>Recover Component</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
