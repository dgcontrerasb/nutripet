import React from 'react';

/**
 * Evita la pantalla en blanco: si algo falla al mostrar la app,
 * se ofrece recargar en lugar de dejar la página vacía.
 */
export class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Error al mostrar la app:', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const isEn = /^\/en(\/|$)/i.test(window.location.pathname);
    return (
      <div role="alert" className="min-h-screen bg-[#f5f4f0] flex flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-2xl font-bold text-stone-900">
          {isEn ? 'Let’s reload NutriPet' : 'Recarguemos NutriPet'}
        </h1>
        <p className="text-base text-stone-700 max-w-sm">
          {isEn
            ? 'This screen could not open. Reload the page to get the latest version.'
            : 'No pudimos abrir esta pantalla. Recarga la página para usar la versión más reciente.'}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="min-h-11 px-6 rounded-xl bg-[#143826] hover:bg-[#1a4a32] text-white text-base font-bold cursor-pointer"
        >
          {isEn ? 'Reload' : 'Recargar'}
        </button>
      </div>
    );
  }
}
