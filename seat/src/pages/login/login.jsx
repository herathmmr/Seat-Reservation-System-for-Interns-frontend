import axios from "axios";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function LoginPG() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  function login(e) {
    e.preventDefault();

    axios
      .post("http://localhost:3004/api/users/login", {
        email,
        password,
      })
      .then((res) => {
        console.log(res);
        const user = res.data.user;

        localStorage.setItem("token", res.data.token);

        if (user.role === "admin") {
          toast.success("Login Successful");
          navigate("/admin");
        } else {
          toast.error("Unauthorized user");
          navigate("/home");
        }
      })
      .catch((error) => {
        console.error(error);
        toast.error("Login failed. Check credentials.");
      });
  }

  return (
   <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-[#00B4EB] via-[#0a67b8] to-[#24d517] px-4">

      <div className="w-full max-w-md rounded-2xl shadow-2xl p-8 backdrop-blur-2xl">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">
          Login 
        </h2>
        <form onSubmit={login} className="space-y-5">
          <div>
            <label className="block text-gray-600 mb-2 font-medium">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none"
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label className="block text-gray-600 mb-2 font-medium">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none"
              placeholder="Enter your password"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-purple-500 hover:bg-purple-700 text-white font-semibold rounded-xl shadow-md transition-all duration-300"
          >
            Login
          </button>
        </form>

        <p className="text-center text-gray-100 text-sm mt-6">
          Don’t have an account?{" "}
          <a href="/register" className="text-purple-600 font-semibold hover:underline">
            Register
          </a>
        </p>
      </div>
    </div>
  );
}
