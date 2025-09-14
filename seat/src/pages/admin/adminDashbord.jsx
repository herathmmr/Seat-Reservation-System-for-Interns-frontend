import { FaHome, FaUsers, FaCog, FaSignOutAlt } from "react-icons/fa";

export default function AdminDashboard() {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-800 text-white flex flex-col">
        <div className="p-4 text-2xl font-bold text-center border-b border-gray-700">
          Admin Panel
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button className="flex items-center w-full p-2 rounded-lg bg-gray-700">
            <FaHome className="mr-2" /> Dashboard
          </button>
          <button className="flex items-center w-full p-2 rounded-lg hover:bg-gray-700">
            <FaUsers className="mr-2" /> Users
          </button>
          <button className="flex items-center w-full p-2 rounded-lg hover:bg-gray-700">
            <FaCog className="mr-2" /> Seat Management
          </button>
        </nav>

        <div className="p-4 border-t border-gray-700">
          <button className="flex items-center w-full p-2 rounded-lg hover:bg-gray-700">
            <FaSignOutAlt className="mr-2" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6">
        <h1 className="text-2xl font-bold mb-4">Dashboard Overview</h1>

        <div className="grid grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-lg shadow">
            <h2 className="text-lg font-semibold">Total Users</h2>
            <p className="text-2xl font-bold mt-2">120</p>
          </div>
          <div className="p-6 bg-white rounded-lg shadow">
            <h2 className="text-lg font-semibold">Active seats</h2>
            <p className="text-2xl font-bold mt-2">35</p>
          </div>
         
        </div>

        

        <h1 className="text-2xl font-bold my-6">Settings</h1>
        <div className="p-6 bg-white rounded-lg shadow">
          <p>Here you can configure system settings...</p>
        </div>
      </main>
    </div>
  );
}
