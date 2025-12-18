import React from 'react'
import Header from '../components/Header.jsx';
import LandingImage from './../assets/images/landing_image.png';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Card from 'react-bootstrap/Card'
import Col from 'react-bootstrap/Col'

export default function HomePage() {
    return (
        <>
            <img src={LandingImage} alt="Landing Page" className="landing-image" />
            <Header />
            <main>
                <section className="" style={{ height: '100vh' }}>
                    <div className="container hero" style={{ paddingTop: '260px' }}>
                        <div className="hero-text">
                            <h2 style={{ width: '50%', fontFamily: 'Lato-bold', fontSize: '6rem' }}>Stay on Top of Your Health</h2>
                            <p style={{ width: '80%', fontSize: '1.8rem', marginTop: '3rem' }}>
                                Track your health, gain insights with AI, and take control of your
                                well-being. All in one simple, secure app.
                            </p>
                        </div>
                    </div>
                </section>
                <section id="features" className='d-flex align-items-center justify-content-end' style={{ height: '100vh', backgroundColor: 'rgb(223,234,236)' }}>
                    <div className="d-flex align-items-end container hero">
                        <div className="hero-text flex-grow-1" style={{ textAlign: 'end' }}>
                            <div style={{ display: 'flex', justifyContent: 'end' }}>
                                <h2 style={{ width: '50%', fontFamily: 'Lato-bold', fontSize: '6rem', textAlign: 'end' }}>AI-Powered Summaries</h2>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'end' }}>
                                <p style={{ width: '80%', fontSize: '1.8rem', marginTop: '3rem' }}>
                                    Track your health, gain insights with AI, and take control of your
                                    well-being. All in one simple, secure app.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
                <section id="screenshots" className="section" style={{ height: '100vh', backgroundColor: 'rgb(223,234,236)' }}>
                    <div className="container text-center" style={{ paddingTop: '120px' }}>
                        <h2 style={{ fontFamily: 'Lato-bold', fontSize: '6rem' }}>How It Works</h2>
                        <p style={{ fontSize: '1.8rem', marginTop: '3rem' }}>Capture your daily health data effortlessly through our intuitive interface.</p>
                    </div>
                    <Container style={{ paddingTop: '100px' }}>
                        <Row className='d-flex align-items-center justify-content-center'>
                            <Col className='text-center'>
                                <div className='d-flex align-items-center justify-content-center'>
                                    <Card style={{ width: '4rem', textAlign: 'center' }} body>1</Card>
                                </div>
                                <div style={{ paddingTop: '5rem' }}>
                                    <h4 style={{ fontFamily: 'Lato-bold', fontSize: '2rem' }}>Create your profile</h4>
                                    <p style={{ fontSize: '1.2rem', marginTop: '3rem' }}>Set up your account with personal details like weight, activity level, health summaries and preventive insights.</p>
                                </div>
                            </Col>
                            <Col className='text-center'>
                                <div className='d-flex align-items-center justify-content-center'>
                                    <Card style={{ width: '4rem', textAlign: 'center' }} body>2</Card>
                                </div>
                                <div style={{ paddingTop: '5rem' }}>
                                    <h4 style={{ fontFamily: 'Lato-bold', fontSize: '2rem' }}>Daily Wellness Tracking</h4>
                                    <p style={{ fontSize: '1.2rem', marginTop: '3rem' }}>Track steps, heart rate, hydration, sleep, and more—brought together in a clean, easy-to-read dashboard.</p>
                                </div>
                            </Col>
                            <Col className='text-center'>
                                <div className='d-flex align-items-center justify-content-center'>
                                    <Card style={{ width: '4rem', textAlign: 'center' }} body>3</Card>
                                </div>
                                <div style={{ paddingTop: '5rem' }}>
                                    <h4 style={{ fontFamily: 'Lato-bold', fontSize: '2rem' }}>AI Powered Summaries</h4>
                                    <p style={{ fontSize: '1.2rem', marginTop: '3rem' }}>Get clear, intelligent summaries that highlight patterns, trends, and key changes in your health journey.</p>
                                </div>
                            </Col>
                        </Row>
                    </Container>
                </section>
            </main>
            <footer>
                <div className="d-flex justify-content-center align-items-center">
                    <h6 style={{ marginTop:'10px', fontSize:'1.2rem' }}>© 2025 Health Diary. All rights reserved.</h6>
                </div>
            </footer>
        </>

    )
}