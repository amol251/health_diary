import { useState } from "react";
import { Form, Button } from "react-bootstrap";
import AuthLayout from "../components/AuthLayout";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import loginIllustration from "../assets/images/login_illustration.png";

export default function LoginForm() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            const response = await axios.post('http://localhost:4000/auth/login', { email, password });
            const token = response.data.token;
            localStorage.setItem("token", token);
            navigate("/dashboard");
        } catch (err) {
            setError("Invalid email or password");
        }
    };

    return (
        <AuthLayout illustration={loginIllustration}>
            <h1 className="fw-bold mb-2">Holla, Welcome Back</h1>
            <p className="text-muted mb-4">
                Hey, welcome back to your special place
            </p>

            <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control type="email" placeholder="Email" onChange={(e)=>setEmail(e.target.value)}/>
                </Form.Group>

                <Form.Group className="mb-3">
                    <Form.Label>Password</Form.Label>
                    <Form.Control type="password" placeholder="Password" onChange={(e)=>setPassword(e.target.value)}/>
                </Form.Group>

                <div className="d-flex justify-content-between align-items-center mb-3">
                    <Form.Check type="checkbox" label="Remember me" />
                    <Link to="#" className="text-primary">
                        Forgot Password?
                    </Link>
                </div>

                <Button variant="primary" type="submit" className="w-100 py-2">
                    Sign In
                </Button>
            </Form>

            <p className="text-center mt-4">
                Don't have an account?{" "}
                <Link to="/register" className="fw-semibold text-primary">
                    Sign Up
                </Link>
            </p>
        </AuthLayout>
    );
}