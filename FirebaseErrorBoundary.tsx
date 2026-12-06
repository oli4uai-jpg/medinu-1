import { Component, type ErrorInfo, type ReactNode } from 'react';
import { FIREBASE_CONSOLE_DATA_URL } from '../lib/firebase';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
  isQuotaError: boolean;
}

export class FirebaseErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
    isQuotaError: false,
  };

  static getDerivedStateFromError(error: Error): State {
    const raw = error?.message || 'An unexpected cloud database error occurred.';
    const isQuotaError = raw.toLowerCase().includes('quota exceeded');
    let friendly = raw;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.error === 'string') {
        friendly = `${parsed.error} (${parsed.operationType || 'operation'} on ${parsed.path || 'firestore'})`;
      }
    } catch {
      // keep raw message
    }
    return {
      hasError: true,
      message: friendly,
      isQuotaError,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('FirebaseErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-xl mx-auto my-8 p-6 bg-white border border-rose-200 rounded-2xl shadow-sm space-y-3">
          <h2 className="font-display font-bold text-lg text-[#0F294A]">
            {this.state.isQuotaError ? 'Cloud Database Daily Quota Reached' : 'Cloud Database Sync Notice'}
          </h2>
          <p className="text-xs text-slate-700 leading-relaxed break-words">
            {this.state.isQuotaError
              ? 'Your Firestore free-tier daily quota has been reached. Quota resets tomorrow, or you can inspect/upgrade your database in Firebase Console.'
              : this.state.message}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '', isQuotaError: false })}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0F294A] rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              Retry View
            </button>
            {this.state.isQuotaError && (
              <a
                href={`${FIREBASE_CONSOLE_DATA_URL}?openUpgradeDialog=true`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100"
              >
                Open Firebase Console
              </a>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
