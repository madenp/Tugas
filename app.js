const { useState, useEffect } = React;

// GANTI URL INI DENGAN URL WEB APP GOOGLE APPS SCRIPT ANDA
const GAS_URL = "https://script.google.com/macros/s/AKfycbxO62HNQ2eUOyokesFUmYlotnCnF5t8hL5MIkSJ35BSqBOm_l-9qUW4RmkId9iPIIno/exec"; 

/**
 * Komponen UTAMA (App)
 */
function App() {
  const [user, setUser] = useState(null);

  // Check Local Storage on load
  useEffect(() => {
    const savedUser = localStorage.getItem('tugas_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData) => {
    localStorage.setItem('tugas_user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('tugas_user');
    setUser(null);
  };

  return (
    <React.Fragment>
      {!user ? (
        <Login onLogin={handleLogin} />
      ) : (
        <Dashboard user={user} onLogout={handleLogout} />
      )}
      
      {/* Visual Indicator of Anti-Cheat */}
      <div className="anti-cheat-active">
        <i className='bx bx-shield-quarter'></i> Mode Anti-Curang Aktif
      </div>
    </React.Fragment>
  );
}

/**
 * Komponen LOGIN
 */
function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Anti-cheat function prevention
  const preventCheat = (e) => {
    e.preventDefault();
    Swal.fire({
      icon: 'warning',
      title: 'Dilarang',
      text: 'Fitur Copy, Paste, atau Klik Kanan dimatikan!',
      timer: 1500,
      showConfirmButton: false
    });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      Swal.fire('Error', 'Username dan Password wajib diisi', 'error');
      return;
    }

    setLoading(true);
    try {
      // Menggunakan GET request (JSONP fallback tidak perlu bila headers CORS JS Apps Script sudah diset, tapi Apps Script merespon GET redirect lebih cepat drpd POST untuk simpel query)
      const url = `${GAS_URL}?action=login&username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;
      const response = await fetch(url);
      const result = await response.json();
      
      if (result.status === 'success') {
        Swal.fire({
          icon: 'success',
          title: 'Berhasil Login',
          showConfirmButton: false,
          timer: 1000
        });
        onLogin(result.data);
      } else {
        Swal.fire('Login Gagal', result.message, 'error');
      }
    } catch (error) {
      console.error("Login Error:", error);
      Swal.fire('Error Interupsi', 'Gagal menghubungi server database', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-header">
          <h1>Portal Tugas</h1>
          <p>Login menggunakan identitas akademik Anda</p>
        </div>
        
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label>NIM/Username</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Masukkan NIM..." 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onPaste={preventCheat}
              onCopy={preventCheat}
              onCut={preventCheat}
              disabled={loading}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              className="form-control" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onPaste={preventCheat}
              onCopy={preventCheat}
              onCut={preventCheat}
              disabled={loading}
              required
            />
          </div>
          
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <i className='bx bx-loader-alt bx-spin'></i> : <i className='bx bx-log-in'></i>}
            {loading ? 'Memproses...' : 'Masuk Sistem'}
          </button>
        </form>
      </div>
    </div>
  );
}

/**
 * Komponen DASHBOARD
 */
function Dashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  
  // State Input Form
  const [judul, setJudul] = useState("");
  const [rangkuman, setRangkuman] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [requestingReset, setRequestingReset] = useState(false);

  // State Soal
  const [soals, setSoals] = useState([]);
  const [loadingSoal, setLoadingSoal] = useState(true);
  const [selectedSoal, setSelectedSoal] = useState(null);

  // Load History
  const fetchTasks = async () => {
    setLoadingTasks(true);
    try {
      const url = `${GAS_URL}?action=read&username=${encodeURIComponent(user.username)}`;
      const response = await fetch(url);
      const result = await response.json();
      
      if (result.status === 'success') {
        setTasks(result.data || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingTasks(false);
    }
  };

  // Load Soal
  const fetchSoals = async () => {
    setLoadingSoal(true);
    try {
      const url = `${GAS_URL}?action=readSoal`;
      const response = await fetch(url);
      const result = await response.json();
      
      if (result.status === 'success') {
        setSoals(result.data || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingSoal(false);
    }
  };

  useEffect(() => {
    // Initial load
    fetchTasks();
    fetchSoals();
    // eslint-disable-next-line
  }, []);

  // Handler Anti-Cheat global on inputs
  const preventCheat = (e) => {
    e.preventDefault();
    Swal.fire({
      icon: 'warning',
      title: 'Peringatan Sistem',
      text: 'Tindakan ini (Copy/Paste/Klik Kanan) terekam sebagai kecurangan. Anda harus mengetik manual.',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000
    });
  };

  const handleRequestReset = async () => {
    if (!judul) return;

    Swal.fire({
      title: 'Yakin Minta Reset?',
      text: "Jika disetujui guru, jawaban ini akan dihapus dan Anda bisa mengulanginya.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Ya, Minta Reset',
      cancelButtonText: 'Batal'
    }).then(async (result) => {
      if (result.isConfirmed) {
        setRequestingReset(true);
        try {
          const payload = {
            action: "requestReset",
            username: user.username,
            judul: judul
          };

          const response = await fetch(GAS_URL, {
            method: 'POST',
            headers: {
              'Content-Type': 'text/plain;charset=utf-8', 
            },
            body: JSON.stringify(payload)
          });
          
          const reqResult = await response.json();
          
          if (reqResult.status === 'success') {
            Swal.fire('Berhasil', 'Permintaan reset berhasil dikirim!', 'success');
            fetchTasks(); // Memuat ulang data dari server
          } else {
            Swal.fire('Gagal', reqResult.message, 'error');
          }
        } catch (error) {
          console.error("Reset Error:", error);
          Swal.fire('Error', 'Gagal mengirim permintaan reset', 'error');
        } finally {
          setRequestingReset(false);
        }
      }
    });
  };

  const handleSubmitTugas = async (e) => {
    e.preventDefault();
    if (!judul.trim() || !rangkuman.trim()) {
      Swal.fire('Ops!', 'Silakan pilih Soal dan lengkapi isi jawaban!', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      // POST body dengan format JSON raw text
      const payload = {
        action: "create",
        username: user.username,
        judul: judul.trim(),
        rangkuman: rangkuman.trim()
      };

      const response = await fetch(GAS_URL, {
        method: 'POST',
        // content-type text/plain is safer for bypassing exact direct CORS preflights sometimes with Google Apps Script
        headers: {
          'Content-Type': 'text/plain;charset=utf-8', 
        },
        body: JSON.stringify(payload)
      });
      
      const result = await response.json();
      
      if (result.status === 'success') {
        Swal.fire('Berhasil', 'Tugas berhasil dikumpulkan!', 'success');
        setJudul("");
        setRangkuman("");
        // Reload tasks
        fetchTasks();
      } else {
        Swal.fire('Gagal Menyimpan', result.message, 'error');
      }
    } catch (error) {
      console.error("Submit Error:", error);
      Swal.fire('Error', 'Gagal mengirim tugas ke server', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogoutConfirm = () => {
    Swal.fire({
      title: 'Keluar aplikasi?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Ya, Keluar',
      cancelButtonText: 'Batal'
    }).then((result) => {
      if (result.isConfirmed) {
        onLogout();
      }
    });
  };

  return (
    <div className="dashboard-wrapper">
      <nav className="navbar">
        <div className="nav-brand">
          <i className='bx bxs-graduation'></i>
          E-Tugas Center
        </div>
        <div className="user-info">
          <div className="user-name">
            <i className='bx bx-user-circle' style={{marginRight: '5px', color: '#4F46E5', fontSize: '1.2rem', verticalAlign: 'middle'}}></i>
            {user.nama} ({user.username})
          </div>
          <button className="btn btn-danger" onClick={handleLogoutConfirm}>
            <i className='bx bx-log-out'></i> Keluar
          </button>
        </div>
      </nav>

      <form onSubmit={handleSubmitTugas} className="container dashboard-grid">
        
        {/* Kolom Kiri: Pilih Soal & Preview */}
        <div className="left-column" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <div className="card-title" style={{ marginBottom: '1rem' }}>
              <i className='bx bx-list-ol'></i> Pilih Angka Soal
            </div>
            
            {loadingSoal ? (
              <div style={{ padding: '1rem', textAlign: 'center', color: '#6B7280', fontSize: '0.875rem' }}>
                <i className='bx bx-loader-alt bx-spin'></i> Memuat Daftar Soal...
              </div>
            ) : (
              <div className="soal-grid">
                {soals.map((s, idx) => {
                  const soalId = `Soal No. ${s.no}`;
                  const isCompleted = tasks.some(t => t.judul === soalId);
                  const isActive = judul === soalId;
                  
                  return (
                    <button
                      key={idx}
                      type="button"
                      title={isCompleted ? "Sudah Dikerjakan" : "Belum Dikerjakan"}
                      className={`soal-btn ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        setJudul(soalId);
                        setSelectedSoal(s.soal);
                      }}
                      disabled={submitting}
                    >
                      {s.no}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          
          <div className="alert-warning" style={{ marginBottom: 0 }}>
            <i className='bx bx-error'></i>
            <div>
              Fitur Salin/Tempel (Paste) dinonaktifkan sistem. Semua tugas harus dikerjakan dengan <strong>mengetik manual</strong>.
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Tulis Jawaban & History */}
        <div className="right-column" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Card Lembar Jawaban / Placeholder */}
          {!judul ? (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem 2rem', textAlign: 'center', color: '#6B7280', minHeight: '300px' }}>
              <i className='bx bx-pointer' style={{ fontSize: '4rem', color: '#D1D5DB', marginBottom: '1rem' }}></i>
              <h3 style={{ color: '#374151', marginBottom: '0.5rem' }}>Pilih Soal Terlebih Dahulu</h3>
              <p style={{ fontSize: '0.95rem', lineHeight: '1.5' }}>Silakan klik salah satu angka soal yang berwarna <strong>putih</strong> (belum dikerjakan) pada panel di sebelah kiri untuk mulai membaca dan menjawab.</p>
            </div>
          ) : (
            <div className="card">
              <div className="card-title">
                <i className='bx bx-edit'></i> Lembar Jawaban
              </div>

              {selectedSoal && (
                <div style={{ padding: '1rem', backgroundColor: '#F0F9FF', borderLeft: '4px solid #3B82F6', borderRadius: '4px', marginBottom: '1.5rem', fontSize: '0.95rem', color: '#1E3A8A' }}>
                  <strong><i className='bx bx-info-circle'></i> Pertanyaan:</strong> <br/>
                  <div style={{ marginTop: '0.5rem', whiteSpace: 'pre-wrap' }}>{selectedSoal}</div>
                </div>
              )}

              {(() => {
                const activeTask = tasks.find(t => t.judul === judul);
                const isCompleted = !!activeTask;
                const isRequestingReset = activeTask?.statusReset === "Meminta Reset Jawaban";

                return (
                  <React.Fragment>
                    <div className="form-group">
                      <label>
                        Isi Jawaban/Rangkuman 
                        {isCompleted ? <span style={{ color: '#10B981', marginLeft: '0.5rem' }}>(Telah Terjawab)</span> : " (Ketik manual...)"}
                      </label>
                      <textarea 
                        className="form-control" 
                        placeholder={isCompleted ? "Soal ini sudah dijawab. Jika ingin mengulang, silakan request reset di bawah." : "Mulai ketik jawaban Anda di sini..."}
                        value={isCompleted ? activeTask.rangkuman : rangkuman}
                        onChange={e => setRangkuman(e.target.value)}
                        onPaste={preventCheat}
                        onCopy={preventCheat}
                        onCut={preventCheat}
                        onDrop={preventCheat} 
                        onContextMenu={preventCheat} 
                        disabled={submitting || isCompleted}
                        style={{ minHeight: '150px', backgroundColor: isCompleted ? '#F3F4F6' : '#fff' }}
                      />
                    </div>

                    {!isCompleted ? (
                      <button type="submit" className="btn btn-primary" disabled={submitting || !judul}>
                        {submitting ? <i className='bx bx-loader-alt bx-spin'></i> : <i className='bx bx-send'></i>}
                        {submitting ? 'Menyimpan...' : 'Kumpulkan Tugas'}
                      </button>
                    ) : (
                      <button 
                        type="button" 
                        className="btn" 
                        style={{ 
                          backgroundColor: isRequestingReset ? '#F3F4F6' : '#FEF3C7', 
                          color: isRequestingReset ? '#9CA3AF' : '#D97706',
                          border: isRequestingReset ? '1px solid #E5E7EB' : '1px solid #FCD34D'
                        }}
                        onClick={handleRequestReset}
                        disabled={isRequestingReset || requestingReset}
                      >
                        {requestingReset ? <i className='bx bx-loader-alt bx-spin'></i> : <i className='bx bx-reset'></i>}
                        {isRequestingReset ? "Menunggu Persetujuan Reset" : (requestingReset ? "Memproses..." : "Request Reset Jawaban")}
                      </button>
                    )}
                  </React.Fragment>
                );
              })()}
            </div>
          )}

          {/* Kolom Kanan: History Tasks */}
          <div className="card">
            <div className="card-title">
              <i className='bx bx-history'></i> Riwayat Tugas Saya
            </div>
          
          {loadingTasks ? (
            <div className="loader-container">
              <div className="spinner"></div>
            </div>
          ) : tasks.length === 0 ? (
            <div style={{textAlign: 'center', padding: '2rem', color: '#6B7280'}}>
              <i className='bx bx-folder-open' style={{fontSize: '3rem', marginBottom: '1rem'}}></i>
              <p>Belum ada riwayat tugas yang dikumpulkan.</p>
            </div>
          ) : (
            <div className="task-list">
              {tasks.map((task, index) => (
                <div className="task-item" key={index}>
                  <div className="task-header">
                    <span className="task-date">
                      <i className='bx bxs-calendar'></i> {new Date(task.timestamp).toLocaleString('id-ID')}
                    </span>
                    <span style={{fontSize: '0.75rem', backgroundColor: '#D1FAE5', color: '#065F46', padding: '0.2rem 0.5rem', borderRadius: '10px'}}>
                      Disubmit
                    </span>
                  </div>
                  <div className="task-title">{task.judul}</div>
                  <div className="task-preview">{task.rangkuman}</div>
                </div>
              ))}
            </div>
          )}

          </div>
        </div>
      </form>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
