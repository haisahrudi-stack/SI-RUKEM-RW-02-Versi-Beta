import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Terjadi kesalahan pada aplikasi.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && typeof parsed.error === 'string') {
          friendly = `Akses data ditolak atau gagal (${parsed.operationType || 'operasi'}): ${parsed.error}`;
        }
      } catch {
        // Keep plain error message
      }

      return (
        <div className="min-h-screen grid place-items-center bg-[#f3f6f9] p-6">
          <div className="bg-white border border-[#e3eaf0] rounded-[14px] shadow-[0_8px_24px_#18364b12] max-w-lg w-full p-6">
            <h1 className="text-lg font-bold text-[#203040] m-0">
              Terjadi Gangguan Sistem
            </h1>
            <p className="text-sm text-[#6b7b88] mt-2 mb-4 break-words">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-[9px] bg-[#246b8f] hover:bg-[#1c5978] text-white font-semibold text-sm cursor-pointer border-0"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
