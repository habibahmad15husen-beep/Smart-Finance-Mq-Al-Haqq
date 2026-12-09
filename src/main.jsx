import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx/src/App.jsx';
import AcademicPortal from './AcademicPortal.jsx';
import PortalHome from './PortalHome.jsx';
import './style.css/src/style.css';

// Diagnostic global handlers: catch failures outside React rendering.
window.addEventListener('error', (event) => {
  const root = document.getElementById('root');
  if (root && (!root.textContent || root.textContent.trim() === 'Memuat aplikasi...')) {
    root.innerHTML = '<main style="padding:28px;font-family:Arial;color:#183b29"><h2>Aplikasi gagal dimuat</h2><pre style="white-space:pre-wrap;overflow-wrap:anywhere"></pre></main>';
    root.querySelector('pre').textContent = event.message || 'Kesalahan JavaScript tidak diketahui';
  }
});
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  const root = document.getElementById('root');
  if (root && (!root.textContent || root.textContent.trim() === 'Memuat aplikasi...')) {
    root.innerHTML = '<main style="padding:28px;font-family:Arial;color:#183b29"><h2>Aplikasi mengalami kendala</h2><pre style="white-space:pre-wrap;overflow-wrap:anywhere"></pre></main>';
    root.querySelector('pre').textContent = String(event.reason?.message || event.reason || 'Kesalahan proses asynchronous');
  }
});

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('Application render error:', error, info?.componentStack);
  }
  render() {
    if (this.state.error) {
      return (
        <main style={{minHeight:'100vh',padding:'32px 20px',boxSizing:'border-box',background:'#f4f7f4',fontFamily:'Arial,sans-serif',color:'#183b29'}}>
          <section style={{maxWidth:680,margin:'8vh auto',padding:24,background:'#fff',border:'1px solid #d8e5dc',borderRadius:16}}>
            <h1 style={{marginTop:0}}>Aplikasi mengalami kendala</h1>
            <p>Halaman gagal dimuat. Pesan teknis untuk pemeriksaan:</p>
            <pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',padding:14,background:'#f5f5f5',borderRadius:8,fontSize:13}}>{String(this.state.error?.message || this.state.error)}</pre>
            <p>Silakan kirim tangkapan layar ini kepada pengelola aplikasi.</p>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppErrorBoundary>
      {(window.location.pathname.startsWith('/akademik') || window.location.pathname.startsWith('/portal-akademik')) ? <AcademicPortal /> : (window.location.pathname.startsWith('/keuangan') || window.location.pathname.startsWith('/finance')) ? <App /> : <PortalHome />}
    </AppErrorBoundary>
  </React.StrictMode>
);
