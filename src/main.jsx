import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx/src/App.jsx';
import './style.css/src/style.css';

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
      <App />
    </AppErrorBoundary>
  </React.StrictMode>
);
