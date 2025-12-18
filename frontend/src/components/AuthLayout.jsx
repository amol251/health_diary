// src/components/AuthLayout.jsx
import { Container, Row, Col } from "react-bootstrap";

export default function AuthLayout({ illustration, children }) {
  return (
    <Container fluid className="min-vh-100 bg-light">
      <Row className="min-vh-100">
        
        {/* Left Section */}
        <Col
          md={6}
          className="d-flex justify-content-center align-items-center p-5 bg-white"
        >
          <div style={{ maxWidth: "400px", width: "100%" }}>
            {children}
          </div>
        </Col>

        {/* Right Section */}
        <Col
          md={6}
          className="d-none d-md-flex justify-content-center align-items-center"
          style={{
            background: "linear-gradient(135deg, #7F57FF, #6A34FF)",
          }}
        >
          <img
            src={illustration}
            alt="Illustration"
            style={{ width: "75%", maxWidth: "500px" }}
          />
        </Col>
      </Row>
    </Container>
  );
}
