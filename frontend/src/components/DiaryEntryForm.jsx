import { useState } from "react";
import axios from "axios";
import { Card, Form, Row, Col, Button, Alert } from "react-bootstrap";



export default function DiaryEntryForm({ onEntryAdded }) {
    const [entry, setEntry] = useState({
        steps: '',
        sleepHours: '',
        waterIntake: '',
        heartRate: '',
        caloriesBurnt: '',
        text: ''
    });
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEntry(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);
        try {
            const token = localStorage.getItem('token') || '';
            await axios.post('http://localhost:4000/diary', entry, {
                headers: { Authorization: 'Bearer ' + token },
            });
            setSuccess("Entry added successfully!");
            // Clear form
            setEntry({
                steps: '', sleepHours: '', waterIntake: '',
                heartRate: '', caloriesBurnt: '', text: ''
            });
            if (onEntryAdded) {
                onEntryAdded();
            }
        } catch (err) {
            setError("Failed to add entry. Please try again.");
            console.error(err);
        }
    };

    return (
        <Card className="mt-4 shadow-sm">
            <Card.Body>
                {/* <h3 className="mb-4 fw-bold">Add a New Diary Entry</h3> */}

                <Form onSubmit={handleSubmit}>
                    <Row className="mb-3">
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Steps</Form.Label>
                                <Form.Control
                                    type="number"
                                    name="steps"
                                    placeholder="Steps"
                                    value={entry.steps}
                                    onChange={handleChange}
                                />
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Sleep (hours)</Form.Label>
                                <Form.Control
                                    type="number"
                                    name="sleepHours"
                                    placeholder="Sleep (hours)"
                                    value={entry.sleepHours}
                                    onChange={handleChange}
                                />
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Water Intake (L)</Form.Label>
                                <Form.Control
                                    type="number"
                                    name="waterIntake"
                                    placeholder="Water Intake"
                                    value={entry.waterIntake}
                                    onChange={handleChange}
                                />
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Heart Rate (bpm)</Form.Label>
                                <Form.Control
                                    type="number"
                                    name="heartRate"
                                    placeholder="Heart Rate"
                                    value={entry.heartRate}
                                    onChange={handleChange}
                                />
                            </Form.Group>
                        </Col>

                        <Col md={12}>
                            <Form.Group className="mb-3">
                                <Form.Label>Calories Burnt</Form.Label>
                                <Form.Control
                                    type="number"
                                    name="caloriesBurnt"
                                    placeholder="Calories Burnt"
                                    value={entry.caloriesBurnt}
                                    onChange={handleChange}
                                />
                            </Form.Group>
                        </Col>
                    </Row>

                    <Form.Group className="mb-3">
                        <Form.Label>Notes</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={3}
                            name="text"
                            placeholder="Add any notes..."
                            value={entry.text}
                            onChange={handleChange}
                        />
                    </Form.Group>

                    {error && <Alert variant="danger">{error}</Alert>}
                    {success && <Alert variant="success">{success}</Alert>}

                    <Button variant="primary" type="submit" className="w-100 py-2 mt-2">
                        Add Entry
                    </Button>
                </Form>
            </Card.Body>
        </Card>
    );
}