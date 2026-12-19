import { Route, Routes } from 'react-router-dom'
import GuestRoute from '@/components/auth/GuestRoute'
import OwnerRoute from '@/components/auth/OwnerRoute'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import AkunPage from '@/Presentation/Akun/page/Akun'
import Catatan from '@/Presentation/catatan/page/Catatan'
import Dashboard from '@/Presentation/Dashboard/page/Dashboard'
import Login from '@/Presentation/Authentication/page/Login'
import MenuPage from '@/Presentation/Menus/page/Menu'
import NotFound from '@/Presentation/NotFound/page/NotFound'
import PanduanPage from '@/Presentation/Panduan/page/Panduan'
import Riwayat from '@/Presentation/Riwayat/page/Riwayat'
import Ulasan from '@/Presentation/Ulasan/page/Ulasan'

function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/catat" element={<Catatan />} />
        <Route path="/riwayat" element={<Riwayat />} />
        <Route path="/ulasan" element={<Ulasan />} />
        <Route path="/panduan" element={<PanduanPage />} />

        <Route element={<OwnerRoute />}>
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/akun" element={<AkunPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App
