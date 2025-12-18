import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { Form, Button } from "react-bootstrap";
import AuthLayout from "./AuthLayout";
import registerIllustration from "../assets/images/login_illustration.png";
export default function RegistrationForm() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            const response = await axios.post('http://localhost:4000/auth/register', { name, email, password });
            const { token } = response.data;
            localStorage.setItem('token', token);
            navigate("/dashboard");
        } catch (err) {
            setError("Registration failed. The email might already be in use.");
        }
    };

    return (
        <AuthLayout illustration={registerIllustration}>
            <h1 className="fw-bold mb-2">Create Account</h1>
            <p className="text-muted mb-4">
                Join us and start tracking your health journey
            </p>

            <Form>
                <Form.Group className="mb-3">
                    <Form.Label>Full Name</Form.Label>
                    <Form.Control type="text" placeholder="John Doe" />
                </Form.Group>

                <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control type="email" placeholder="name@gmail.com" />
                </Form.Group>

                <Form.Group className="mb-3">
                    <Form.Label>Password</Form.Label>
                    <Form.Control type="password" placeholder="••••••••" />
                </Form.Group>

                <Button variant="primary" type="submit" className="w-100 py-2">
                    Create Account
                </Button>
            </Form>

            <p className="text-center mt-4">
                Already have an account?{" "}
                <Link to="/login" className="fw-semibold text-primary">
                    Sign In
                </Link>
            </p>
        </AuthLayout>
    );
}