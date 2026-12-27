import React from 'react';
import { useGameStore } from '../../store/useGameStore';

interface SafeBoundaryProps {
  /** Nama komponen untuk log diagnosa. */
  label: string;
  /**
   * 'silent' = bila komponen UI gagal, sembunyikan saja komponen itu (game tetap jalan, TIDAK pernah layar hitam).
   * 'screen' = bila layar transisi bab / ending gagal, tampilkan kartu pemulihan hangat agar pemain tidak pernah terkunci.
   * 'world'  = bila dunia 3D gagal, tampilkan panel pemulihan ramah dengan tombol Coba Lagi / Muat Ulang.
   */
  mode?: 'silent' | 'screen' | 'world';
  children: React.ReactNode;
}

interface SafeBoundaryState {
  hasError: boolean;
  message: string;
  retries: number;
}

type LpErrorWindow = Window & { __lpErrors?: { label: string; message: string; at: string }[] };

function recordError(label: string, message: string) {
  if (typeof window === 'undefined') return;
  const w = window as LpErrorWindow;
  if (!w.__lpErrors) w.__lpErrors = [];
  w.__lpErrors.push({ label, message, at: new Date().toISOString() });
  if (w.__lpErrors.length > 20) w.__lpErrors.shift();
}

/**
 * Pengaman anti-layar-hitam: satu error render di satu modal / HUD / dunia 3D tidak lagi meruntuhkan
 * seluruh aplikasi. Komponen yang gagal dipulihkan otomatis (maks 3x) agar pemain tetap nyaman bermain.
 */
export class SafeBoundary extends React.Component<SafeBoundaryProps, SafeBoundaryState> {
  state: SafeBoundaryState = { hasError: false, message: '', retries: 0 };
  private retryTimer: number | null = null;

  static getDerivedStateFromError(error: unknown): Partial<SafeBoundaryState> {
    const message = error instanceof Error ? error.message : String(error);
    return { hasError: true, message };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    const message = error instanceof Error ? error.message : String(error);
    recordError(this.props.label, message);
    // eslint-disable-next-line no-console
    console.error(`[LangkahPulang] Komponen "${this.props.label}" gagal dirender:`, error, info.componentStack);

    // Pulihkan otomatis komponen UI yang gagal setelah jeda singkat (maks 3 kali agar tidak berputar terus)
    if (this.state.retries < 3) {
      if (this.retryTimer !== null) window.clearTimeout(this.retryTimer);
      this.retryTimer = window.setTimeout(
        () => {
          this.retryTimer = null;
          this.setState((s) => ({ hasError: false, retries: s.retries + 1 }));
        },
        this.props.mode === 'world' ? 1200 : 2500,
      );
    }
  }

  componentWillUnmount() {
    if (this.retryTimer !== null) window.clearTimeout(this.retryTimer);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, retries: 0 });
  };

  private handleReload = async () => {
    try {
      const st = useGameStore.getState();
      if (st.screen === 'playing' && st.activeSlotId) {
        await st.saveCurrentGame(true);
      }
    } catch {
      // Tetap muat ulang walau penyimpanan gagal
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    if (this.props.mode === 'screen') {
      return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-dusk-950/92 p-6 text-warm-50 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl border border-warm-200/20 bg-dusk-900/95 p-5 text-center shadow-2xl">
            <p className="font-serif text-lg text-warm-100">Menyiapkan halaman cerita...</p>
            <p className="mt-2 text-xs leading-relaxed text-warm-200/75">
              Tampilan sedang disegarkan otomatis. Kamu juga bisa langsung melanjutkan perjalanan dengan aman.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={this.handleRetry}
                className="rounded-full bg-warm-400 px-4 py-2 text-xs font-semibold text-dusk-950 hover:bg-warm-300"
              >
                Segarkan Tampilan
              </button>
              <button
                type="button"
                onClick={() => {
                  const st = useGameStore.getState();
                  if (st.screen === 'chapter_transition') {
                    st.finishChapterTransition();
                  } else if (st.activeDialogue) {
                    useGameStore.setState({ activeDialogue: null, activeNodeId: null });
                  }
                  this.setState({ hasError: false, retries: 0 });
                }}
                className="rounded-full border border-warm-200/30 px-4 py-2 text-xs text-warm-100 hover:border-warm-300"
              >
                Lanjutkan Perjalanan
              </button>
            </div>
          </div>
        </div>
      );
    }
    if (this.props.mode !== 'world') return null;

    const autoRetrying = this.state.retries < 3;
    return (
      <div className="fixed inset-0 z-[50] flex items-center justify-center bg-gradient-to-b from-dusk-950 via-[#151824] to-[#23191d] p-6 text-warm-50">
        <div className="w-full max-w-md rounded-2xl border border-warm-200/20 bg-dusk-950/85 p-5 text-center shadow-2xl">
          <p className="font-serif text-lg text-warm-100">Kota Senja sedang disiapkan ulang...</p>
          <p className="mt-2 text-xs leading-relaxed text-warm-200/75">
            {autoRetrying
              ? 'Grafis 3D sempat tersendat. Kami memulihkannya otomatis — progres perjalananmu tetap aman.'
              : 'Grafis 3D belum berhasil dipulihkan. Progres perjalananmu tetap aman tersimpan.'}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={this.handleRetry}
              className="rounded-full bg-warm-400 px-4 py-2 text-xs font-semibold text-dusk-950 hover:bg-warm-300"
            >
              Coba Pulihkan
            </button>
            <button
              type="button"
              onClick={() => void this.handleReload()}
              className="rounded-full border border-warm-200/30 px-4 py-2 text-xs text-warm-100 hover:border-warm-300"
            >
              Simpan &amp; Muat Ulang
            </button>
          </div>
          <p className="mt-3 truncate font-mono text-[10px] text-warm-300/45">{this.state.message}</p>
        </div>
      </div>
    );
  }
}
