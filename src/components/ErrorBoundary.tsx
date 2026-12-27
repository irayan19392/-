import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Encyclopedia UI error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF8F4] dark:bg-[#141210] p-6 text-center">
          <div className="max-w-md border border-[#E5DDD0] dark:border-[#2E2924] bg-white dark:bg-[#1C1916] p-8">
            <h1 className="font-display text-2xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
              حدث خطأ غير متوقع
            </h1>
            <p className="mt-3 text-sm text-[#5C5248] dark:text-[#ABA093] leading-relaxed">
              يرجى إعادة تحميل الصفحة للمتابعة.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-5 py-2.5 text-sm font-medium bg-[#1B4D3E] text-white hover:bg-[#11352A] cursor-pointer"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
