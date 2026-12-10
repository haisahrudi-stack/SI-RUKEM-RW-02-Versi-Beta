import { useEffect, useState } from 'react';
import { CrudModuleView } from './components/CrudModuleView';
import { DashboardView } from './components/DashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LaporanView } from './components/LaporanView';
import { LoginScreen } from './components/LoginScreen';
import { PenggunaView } from './components/PenggunaView';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import type { OperationalModuleKey } from './config/moduleSchemas';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useRukemData } from './hooks/useRukemData';
import type { ModuleKey } from './types/rukem';

function RukemShell() {
  const { authReady, profile, canReadModule } = useAuth();
  const {
    data,
    loading,
    error,
    refreshAll,
    createItem,
    updateItem,
    deleteItem,
    createIuranEntry,
    saveUserInvite,
    updateUserAccount,
    seedInitialSamples,
  } = useRukemData();

  const [activeModule, setActiveModule] = useState<ModuleKey>('dashboard');

  useEffect(() => {
    if (profile && !canReadModule(activeModule)) {
      setActiveModule('dashboard');
    }
  }, [profile, activeModule, canReadModule]);

  if (!authReady) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#f3f6f9] text-[#526270] text-[14px]">
        Menyiapkan SI RUKEM RW 02 Singowignyo...
      </div>
    );
  }

  if (!profile) {
    return <LoginScreen />;
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[250px_1fr] bg-[#f3f6f9]">
      <Sidebar activeModule={activeModule} onSelectModule={setActiveModule} />

      <div className="min-w-0 flex flex-col">
        <Topbar
          activeModule={activeModule}
          loading={loading}
          onRefresh={() => void refreshAll()}
        />

        <main className="p-4 lg:p-7 max-w-[1600px] w-full mx-auto print-full">
          {error && (
            <div className="p-3.5 rounded-[9px] bg-[#fff0f0] text-[#a43d3d] text-[13px] mb-4">
              {error}
            </div>
          )}

          {activeModule === 'dashboard' && (
            <DashboardView
              data={data}
              onNavigate={setActiveModule}
              onSeedSample={seedInitialSamples}
            />
          )}

          {activeModule === 'laporan' && <LaporanView data={data} />}

          {activeModule === 'pengguna' && profile.role === 'admin' && (
            <PenggunaView
              data={data}
              onSaveInvite={saveUserInvite}
              onDeleteInvite={(id) => deleteItem('user_invites', id)}
              onUpdateUser={updateUserAccount}
            />
          )}

          {activeModule !== 'dashboard' &&
            activeModule !== 'laporan' &&
            activeModule !== 'pengguna' && (
              <CrudModuleView
                moduleKey={activeModule as OperationalModuleKey}
                data={data}
                loading={loading}
                onCreate={createItem}
                onUpdate={updateItem}
                onDelete={deleteItem}
                onCreateIuran={createIuranEntry}
              />
            )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <RukemShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
