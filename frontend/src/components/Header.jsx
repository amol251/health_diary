import react from 'react'
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import Button from 'react-bootstrap/Button';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';

const Header = () => {
  const navStyleLogo = {
    fontFamily: 'Lato-Bold, sans-serif',
    fontSize: '1.8rem',
  };

  const navStyle = {
    fontFamily: 'Lato-Regular, sans-serif',
    fontSize: '1.3rem',
  };

  return (
    <div style={{ position: 'fixed', top: 0, width: '100%' }}>
      <Navbar expand="lg" style={{ zIndex: 10000000, backgroundColor: 'rgb(1,1,1,0.1)', border: 'none' }}>
        <Container>
          <Row className="align-items-center justify-content-between" style={{ width: '100%' }}>
            <Col className='d-flex justify-content-start'>
              <Navbar.Brand href="#home" style={navStyleLogo}>Health Diary</Navbar.Brand>
            </Col>
            <Col className='d-flex justify-content-center'>
              <Navbar.Toggle aria-controls="basic-navbar-nav" />
              <Navbar.Collapse id="basic-navbar-nav">
                <Nav className="me-auto">
                  <Nav.Link href="#home" style={navStyle}>Summaries</Nav.Link>
                  <Nav.Link href="#link" style={navStyle}>How it works</Nav.Link>
                </Nav>
              </Navbar.Collapse>
            </Col>
            <Col className='d-flex justify-content-end'>
              <Button variant="primary" onClick={()=>{
                window.location.href = '/login';
              }}>Get Started</Button>
            </Col>
          </Row>
        </Container>
      </Navbar>
    </div>
  )
}

export default Header