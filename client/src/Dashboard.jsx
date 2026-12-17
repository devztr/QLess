import { useState, useEffect, useCallback } from "react";
import { io } from "socket.io-client";
import api from "./api";

function useLiveQueue(token, refresh) {
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        const socket = io("http://localhost:5000", {
            auth: { token }
        });

        socket.on("connect", () => {
            setConnected(true);
            refresh();
        });

        socket.on("disconnect", () => {
            setConnected(false);
        });

        socket.on("queueUpdated", refresh);

        refresh();

        return () => {
            socket.disconnect();
        };

    }, [token, refresh]);

    return connected;
}


// ================= PATIENT DASHBOARD =================

export function PatientDashboard({ session }) {
    const [doctors, setDoctors] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);

    const loadData = useCallback(async () => {
        try {
            const [doctorRes, appointmentRes] = await Promise.all([
                api.get("/doctors"),
                api.get("/appointments/my")
            ]);

            setDoctors(doctorRes.data);

            const updated = await Promise.all(
                appointmentRes.data.map(async (appointment) => {
                    if (
                        ["waiting", "serving"].includes(appointment.status)
                    ) {
                        const res = await api.get(
                            `/appointments/my/${appointment._id}/status`
                        );

                        return { ...appointment, ...res.data };
                    }

                    return appointment;
                })
            );

            setAppointments(updated);

        } catch (error) {
            setMessage("Failed to load dashboard");
        }
    }, []);

    const connected = useLiveQueue(session.token, loadData);

    async function bookAppointment(doctorId) {
        setBusy(true);
        setMessage("");

        try {
            const res = await api.post("/appointments", { doctorId });

            setMessage(res.data.message);
            await loadData();

        } catch (error) {
            setMessage(
                error.response?.data?.message || "Booking failed"
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <p className={connected ? "online" : "offline"}>
                {connected
                    ? "● Live updates connected"
                    : "● Live updates offline"}
            </p>

            {message && <p className="message">{message}</p>}

            <h2>Available Doctors</h2>

            <div className="card-grid">
                {doctors.map(doctor => (
                    <div className="panel" key={doctor._id}>
                        <h3>{doctor.name}</h3>
                        <p>{doctor.email}</p>

                        <p className={doctor.isAvailable ? "online" : "offline"}>
                            {doctor.isAvailable
                                ? "● Available"
                                : "● Offline"}
                        </p>

                        <button
                            disabled={busy || !doctor.isAvailable}
                            onClick={() => bookAppointment(doctor._id)}
                        >
                            {doctor.isAvailable
                                ? "Book Appointment"
                                : "Booking Unavailable"}
                        </button>
                    </div>
                ))}
            </div>

            <h2>My Appointments</h2>

            {appointments.length === 0 && (
                <p>No appointments yet.</p>
            )}

            <div className="card-grid">
                {appointments.map(appointment => (
                    <div className="panel" key={appointment._id}>

                        <h3>{appointment.doctor?.name}</h3>

                        <p>Your token</p>

                        <div className="token">
                            #{appointment.tokenNumber}
                        </div>

                        <span className={`status ${appointment.status}`}>
                            {appointment.status}
                        </span>

                        {appointment.status === "waiting" && (
                            <>
                                <p>
                                    Currently serving:{" "}
                                    {appointment.currentToken ?? "None"}
                                </p>

                                <p>
                                    Patients ahead:{" "}
                                    {appointment.patientsAhead}
                                </p>
                            </>
                        )}

                        {appointment.status === "serving" && (
                            <p className="online">
                                It's your turn!
                            </p>
                        )}
                    </div>
                ))}
            </div>
        </>
    );
}


// ================= DOCTOR DASHBOARD =================

export function DoctorDashboard({ session }) {
    const [queue, setQueue] = useState([]);
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);
    const [available, setAvailable] = useState(null);

    const loadQueue = useCallback(async () => {
        try {
            const [queueRes, availabilityRes] = await Promise.all([
                api.get("/queue"),
                api.get("/doctors/availability")
            ]);

            setQueue(queueRes.data);
            setAvailable(availabilityRes.data.isAvailable);

        } catch (error) {
            setMessage("Failed to load dashboard");
        }
    }, []);

    const connected = useLiveQueue(session.token, loadQueue);

    const current = queue.find(p => p.status === "serving");

    const waiting = queue.filter(p => p.status === "waiting");


    // Toggle doctor availability

    async function toggleAvailability() {
        setBusy(true);
        setMessage("");

        try {
            const res = await api.patch("/doctors/availability", {
                isAvailable: !available
            });

            setAvailable(res.data.isAvailable);
            setMessage(res.data.message);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Failed to update availability"
            );
        } finally {
            setBusy(false);
        }
    }


    // Queue management controls

    async function handleAction(action) {
        setBusy(true);
        setMessage("");

        try {
            let res;

            if (action === "next") {
                res = await api.post("/queue/next");
            } else {
                res = await api.patch("/queue/current", {
                    status: action
                });
            }

            setMessage(res.data.message);
            await loadQueue();

        } catch (error) {
            setMessage(
                error.response?.data?.message || "Action failed"
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <p className={connected ? "online" : "offline"}>
                {connected
                    ? "● Live updates connected"
                    : "● Live updates offline"}
            </p>

            {message && <p className="message">{message}</p>}


            {/* Doctor availability */}

            <div className="panel availability-panel">
                <div>
                    <h3>Your Availability</h3>

                    <span className={available ? "online" : "offline"}>
                        {available === null
                            ? "Loading..."
                            : available
                                ? "● Online"
                                : "● Offline"}
                    </span>

                    <p>
                        {available === null
                            ? "Checking availability..."
                            : available
                                ? "Patients can book appointments."
                                : "New appointments are disabled."}
                    </p>
                </div>

                <button
                    className={available ? "danger" : ""}
                    onClick={toggleAvailability}
                    disabled={busy || available === null}
                >
                    {available ? "Go Offline" : "Go Online"}
                </button>
            </div>


            {/* Current patient and waiting count */}

            <div className="card-grid">
                <div className="panel">

                    <h3>Currently Serving</h3>

                    <div className="token">
                        {current ? `#${current.tokenNumber}` : "—"}
                    </div>

                    <p>
                        {current?.patient?.name || "No active patient"}
                    </p>

                    <div className="actions">

                        <button
                            disabled={busy || !!current || !waiting.length}
                            onClick={() => handleAction("next")}
                        >
                            Next Patient
                        </button>

                        <button
                            disabled={busy || !current}
                            onClick={() => handleAction("completed")}
                        >
                            Complete
                        </button>

                        <button
                            className="danger"
                            disabled={busy || !current}
                            onClick={() => handleAction("skipped")}
                        >
                            Skip
                        </button>

                    </div>
                </div>

                <div className="panel">
                    <h3>Waiting Patients</h3>

                    <div className="token">
                        {waiting.length}
                    </div>
                </div>
            </div>


            {/* Patient queue */}

            <h2>Patient Queue</h2>

            {queue.length === 0 && <p>Queue is empty.</p>}

            {queue.map(appointment => (
                <div className="queue-row" key={appointment._id}>

                    <strong>#{appointment.tokenNumber}</strong>

                    <span>{appointment.patient?.name}</span>

                    <span className={`status ${appointment.status}`}>
                        {appointment.status}
                    </span>

                </div>
            ))}
        </>
    );
}