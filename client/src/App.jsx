import { useState } from "react";
import api from "./api";
import "./App.css";
import { PatientDashboard, DoctorDashboard } from "./Dashboard";

function App() {
    const [session, setSession] = useState(
        () => JSON.parse(sessionStorage.getItem("session") || "null")
    );

    const [register, setRegister] = useState(false);
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        role: "patient"
    });

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage("");

        try {
            if (register) {
                await api.post("/auth/register", form);

                setRegister(false);
                setMessage("Registration successful. Please login.");

            } else {
                const res = await api.post("/auth/login", {
                    email: form.email,
                    password: form.password
                });

                sessionStorage.setItem(
                    "session",
                    JSON.stringify(res.data)
                );

                setSession(res.data);
            }

        } catch (error) {
            setMessage(
                error.response?.data?.message || "Something went wrong"
            );
        }
    }

    function logout() {
        sessionStorage.removeItem("session");
        setSession(null);
        setMessage("");
    }

    if (session) {
        return (
            <div className="dashboard">
                <nav>
                    <h2>QLess</h2>
                    <button onClick={logout}>Logout</button>
                </nav>

                <h1>Welcome, {session.name}</h1>

                {session.role === "doctor"
    ? <DoctorDashboard session={session} />
    : <PatientDashboard session={session} />
}
            </div>
        );
    }

    return (
        <div className="auth-page">
            <div className="auth-card">
                <h1>QLess</h1>
                <p>Less waiting. Better healthcare.</p>

                <h2>{register ? "Create account" : "Login"}</h2>

                <form onSubmit={handleSubmit}>

                    {register && (
                        <input
                            name="name"
                            placeholder="Full name"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />
                    )}

                    <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={handleChange}
                        required
                    />

                    {register && (
                        <select
                            name="role"
                            value={form.role}
                            onChange={handleChange}
                        >
                            <option value="patient">Patient</option>
                            <option value="doctor">Doctor</option>
                        </select>
                    )}

                    <button type="submit">
                        {register ? "Register" : "Login"}
                    </button>
                </form>

                {message && <p>{message}</p>}

                <button
                    className="link-button"
                    onClick={() => {
                        setRegister(!register);
                        setMessage("");
                    }}
                >
                    {register
                        ? "Already registered? Login"
                        : "New user? Register"}
                </button>
            </div>
        </div>
    );
}

export default App;