import Dashbord from "./pages/admin/adminDashbord";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from 'react-hot-toast';
import LoginPG from "./pages/login/login";
import Register from "./pages/register/register";
import AdminUsers from "./pages/admin/users";
import SeatBooking from "./pages/user/home";

function App() {
  return (
    <BrowserRouter>
     <Toaster />
      <Routes>
        <Route path="/admin" element={<Dashbord />} />
        <Route path="/login" element={<LoginPG />} />
        <Route path="/register" element={<Register />} />
        <Route path="/adminUser" element={< AdminUsers/>} />
        <Route path="/home" element={< SeatBooking/>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
