import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users, Hospital, Droplets, Calendar, Activity, Settings,
  LogOut, BarChart3, Bell, Search, ChevronRight, UserCheck,
  Trash2, Edit, CheckCircle, XCircle, Clock
} from 'lucide-react';

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [token, setToken] = useState(localStorage.getItem("adminToken"));
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [bloodBanks, setBloodBanks] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate('/admin-login');
      return;
    }
    fetchDashboardData();
  }, [token, navigate]);

  const fetchDashboardData = async () => {
    try {
      const res = await fetch(`${apiUrl}/api/admin/dashboard-stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (err) {
      console.error("Failed to fetch stats", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate('/');
  };

  const StatCard = ({ icon, label, value, color }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl p-6 shadow-lg"
    >
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${color} mb-4`}>
        {icon}
      </div>
      <div className="text-3xl font-bold text-gray-800">{value}</div>
      <div className="text-gray-500 text-sm mt-1">{label}</div>
    </motion.div>
  );

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={<Users className="text-blue-600" size={28} />}
          label="Total Donors"
          value={stats?.totalDonors || 0}
          color="bg-blue-100"
        />
        <StatCard
          icon={<Hospital className="text-purple-600" size={28} />}
          label="Hospitals"
          value={stats?.totalHospitals || 0}
          color="bg-purple-100"
        />
        <StatCard
          icon={<Droplets className="text-red-600" size={28} />}
          label="Total Donations"
          value={stats?.totalDonations || 0}
          color="bg-red-100"
        />
        <StatCard
          icon={<Calendar className="text-green-600" size={28} />}
          label="Appointments"
          value={stats?.totalAppointments || 0}
          color="bg-green-100"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Blood Type Distribution</h3>
          <div className="space-y-3">
            {stats?.bloodTypeStats?.map((item) => (
              <div key={item._id} className="flex items-center justify-between">
                <span className="font-semibold text-gray-700">{item._id}</span>
                <div className="flex-1 mx-4 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-500 rounded-full"
                    style={{ width: `${(item.count / (stats?.totalDonations || 1)) * 100}%` }}
                  />
                </div>
                <span className="text-gray-500">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Pending Appointments</h3>
          <div className="space-y-3">
            {stats?.pendingAppointments?.slice(0, 5).map((apt) => (
              <div key={apt._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div>
                  <p className="font-semibold text-gray-800">{apt.donor?.name}</p>
                  <p className="text-sm text-gray-500">{apt.bloodGroup} • {new Date(apt.scheduledDate).toLocaleDateString()}</p>
                </div>
                <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm">
                  {apt.scheduledTime}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const handleVerifyUser = async (userId, currentStatus) => {
    try {
      const res = await fetch(`${apiUrl}/api/admin/users/${userId}/verify`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isVerified: !currentStatus })
      });
      const data = await res.json();
      if (data.success) {
        setUsers(users.map(u => u._id === userId ? { ...u, isVerified: !currentStatus } : u));
      }
    } catch (err) {
      console.error("Failed to verify user", err);
    }
  };

  const handleCompleteAppointment = async (appointmentId) => {
    try {
      const res = await fetch(`${apiUrl}/api/admin/appointments/${appointmentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'completed' })
      });
      const data = await res.json();
      if (data.success) {
        setAppointments(appointments.map(a => a._id === appointmentId ? { ...a, status: 'completed' } : a));
      }
    } catch (err) {
      console.error("Failed to complete appointment", err);
    }
  };

  const renderUsers = () => (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-gray-800">User Management</h3>
        <div className="flex gap-2">
          <button
            onClick={() => fetchData('donor')}
            className="px-4 py-2 bg-blue-100 text-blue-700 rounded-xl text-sm font-medium"
          >
            Donors
          </button>
          <button
            onClick={() => fetchData('hospital')}
            className="px-4 py-2 bg-purple-100 text-purple-700 rounded-xl text-sm font-medium"
          >
            Hospitals
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="text-left py-3 px-4 text-gray-500 font-medium">Name</th>
              <th className="text-left py-3 px-4 text-gray-500 font-medium">Email</th>
              <th className="text-left py-3 px-4 text-gray-500 font-medium">Role</th>
              <th className="text-left py-3 px-4 text-gray-500 font-medium">Status</th>
              <th className="text-left py-3 px-4 text-gray-500 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id} className="border-b hover:bg-gray-50">
                <td className="py-3 px-4 font-medium">{user.name}</td>
                <td className="py-3 px-4 text-gray-600">{user.email}</td>
                <td className="py-3 px-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${user.role === 'donor' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                    }`}>
                    {user.role}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-1 rounded-lg text-xs font-bold ${user.isVerified ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {user.isVerified ? 'VERIFIED' : 'UNVERIFIED'}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <div className="flex gap-2">
                    {user.role === 'hospital' && (
                      <button
                        onClick={() => handleVerifyUser(user._id, user.isVerified)}
                        className={`p-2 rounded-lg ${user.isVerified ? 'text-orange-600 hover:bg-orange-50' : 'text-green-600 hover:bg-green-50'}`}
                        title={user.isVerified ? "Unverify Hospital" : "Verify Hospital"}
                      >
                        <ShieldCheck size={18} />
                      </button>
                    )}
                    <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                      <Edit size={18} />
                    </button>
                    <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderBloodBanks = () => (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-gray-800">Blood Bank Management</h3>
        <button className="px-4 py-2 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600">
          Add Blood Bank
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {bloodBanks.map((bank) => (
          <div key={bank._id} className="border rounded-2xl p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h4 className="font-bold text-gray-800">{bank.name}</h4>
                <p className="text-sm text-gray-500">{bank.address}</p>
              </div>
              <span className={`w-3 h-3 rounded-full ${bank.isActive ? 'bg-green-500' : 'bg-red-500'}`}></span>
            </div>
            <div className="grid grid-cols-4 gap-2 mt-4">
              {Object.entries(bank.bloodAvailability || {}).slice(0, 4).map(([type, qty]) => (
                <div key={type} className="text-center p-2 bg-gray-50 rounded-lg">
                  <div className="text-xs text-gray-500">{type}</div>
                  <div className="font-bold text-red-600">{qty}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderAppointments = () => (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <h3 className="text-xl font-bold text-gray-800 mb-6">Appointment Management</h3>
      <div className="space-y-3">
        {appointments.map((apt) => (
          <div key={apt._id} className="flex items-center justify-between p-4 border rounded-xl">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <Droplets className="text-red-600" size={24} />
              </div>
              <div>
                <p className="font-semibold text-gray-800">{apt.donor?.name || 'Unknown Donor'}</p>
                <p className="text-sm text-gray-500">{apt.bloodGroup} • {new Date(apt.scheduledDate).toLocaleDateString()} at {apt.scheduledTime}</p>
                <p className="text-xs text-blue-600 font-medium">{apt.hospital?.name || apt.bloodBank?.name || 'Unknown Location'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${apt.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                  apt.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                    apt.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                      'bg-red-100 text-red-700'
                }`}>
                {apt.status}
              </span>
              {apt.status !== 'completed' && apt.status !== 'cancelled' && (
                <button
                  onClick={() => handleCompleteAppointment(apt._id)}
                  className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                  title="Mark as Completed"
                >
                  <CheckCircle size={18} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const fetchData = async (role) => {
    try {
      const res = await fetch(`${apiUrl}/api/admin/users?role=${role}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setUsers(data.users);
    } catch (err) {
      console.error("Failed to fetch users", err);
    }
  };

  useEffect(() => {
    if (activeTab === 'users') fetchData('donor');
    if (activeTab === 'bloodBanks') {
      fetch(`${apiUrl}/api/admin/blood-banks`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then(res => res.json()).then(data => {
        if (data.success) setBloodBanks(data.bloodBanks);
      });
    }
    if (activeTab === 'appointments') {
      fetch(`${apiUrl}/api/admin/appointments`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then(res => res.json()).then(data => {
        if (data.success) setAppointments(data.appointments);
      });
    }
  }, [activeTab, token]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <aside className="fixed left-0 top-0 h-full w-64 bg-white shadow-xl z-20">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-red-600 flex items-center gap-2">
            <Droplets size={28} /> RescueAI
          </h1>
          <p className="text-sm text-gray-500 mt-1">Admin Panel</p>
        </div>

        <nav className="px-4 space-y-2">
          {[
            { id: 'dashboard', icon: BarChart3, label: 'Dashboard' },
            { id: 'users', icon: Users, label: 'User Management' },
            { id: 'bloodBanks', icon: Hospital, label: 'Blood Banks' },
            { id: 'appointments', icon: Calendar, label: 'Appointments' },
            { id: 'settings', icon: Settings, label: 'Settings' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === item.id
                  ? 'bg-red-50 text-red-600'
                  : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      <main className="ml-64 p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h2>
            <p className="text-gray-500">Welcome back, Admin</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search..."
                className="pl-10 pr-4 py-2 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <button className="p-2 bg-white rounded-xl shadow text-gray-600 hover:text-red-600">
              <Bell size={20} />
            </button>
          </div>
        </header>

        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'users' && renderUsers()}
        {activeTab === 'bloodBanks' && renderBloodBanks()}
        {activeTab === 'appointments' && renderAppointments()}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Settings</h3>
            <p className="text-gray-500">Settings panel coming soon...</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
