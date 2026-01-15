import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  BarElement,
  ArcElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Form, Button, Card, Row, Col, Modal, Badge } from "react-bootstrap";
import axios from 'axios';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { generateInsights } from '../utils/insights';
import DiaryEntryForm from '../components/DiaryEntryForm';
import AuthenticatedHeader from '../components/AuthenticatedHeader';
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  BarElement,
  ArcElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [chartData, setChartData] = useState(null);
  const [summary, setSummary] = useState("Health Summary It's wonderful to see your commitment to your well-being! You've been consistently achieving a healthy 7 hours of sleep, which is excellent for recovery and overall health. Your hydration levels are also impressive, with one day showing an outstanding 4 liters of water intake. While you had a remarkably active day with over 10,000 steps, there was also a day with significantly less movement. Your heart rate appears stable and healthy across your entries. ### Preventive Insights * **Boost Daily Movement Consistency:** You clearly have the capacity for great activity, as shown by your 10,000+ step day! To maintain consistent energy and cardiovascular health, try to incorporate more movement into your less active days. Even short, brisk walks or active breaks can make a big difference in reaching a more consistent daily step goal.");
  const [loading, setLoading] = useState(true);
  const [visibleMetrics, setVisibleMetrics] = useState(
    chartData?.datasets.map((d) => d.label)
  );
  const [range, setRange] = useState("ALL");
  const [showModal, setShowModal] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';
      const response = await axios.get('http://localhost:4000/api/dashboard', {
        headers: { Authorization: 'Bearer ' + token },
      });
      setChartData(response.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const token = localStorage.getItem('token') || '';
      const response = await axios.get('http://localhost:4000/api/summary', {
        headers: { Authorization: 'Bearer ' + token },
      });
      setSummary(response.data.summary);
    } catch (error) {
      console.error("Error fetching summary:", error);
    }
  };

  useEffect(() => {
    fetchData();
    // fetchSummary();
  }, []);

  const handleNewEntry = () => {
    setShowModal(false);
    fetchData();
    // fetchSummary();
  };

  const renderCharts = () => {
    if (!chartData || !chartData.datasets) {
      return null;
    }

    const filteredDatasets = chartData.datasets
      .filter((ds) => visibleMetrics?.includes(ds.label))
      .map((ds) => ({
        ...ds,
        borderWidth: 2,
        pointRadius: 4,
      }));

    const rangeLimit = range === "7D" ? 7 : range === "30D" ? 30 : chartData.labels.length;
    const labels = chartData.labels.slice(-rangeLimit);

    const chartDataUpdated = {
      labels,
      datasets: filteredDatasets.map((ds) => ({
        ...ds,
        data: ds.data.slice(-rangeLimit),
      })),
    };

    const chartOptions = {
      responsive: true,
      interaction: {
        mode: "index",
        intersect: false,
      },
      plugins: {
        legend: {
          position: "bottom",
        },
        tooltip: {
          enabled: true,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
        },
      },
    };

    const insights = generateInsights(chartData);

    return (
      <div className='container'>
        <div className="pt-4">
          <div className='d-flex justify-content-between align-items-center mb-4'>
            <div>
              <h2 className="fw-bold mb-1">Advanced Health Dashboard</h2>
              <p className="text-muted mb-3">Deep insights into your health trends</p>
            </div>
            <div>
              <Button
                variant="primary"
                className="mb-3"
                // style={{ borderRadius: "50%", width: 48, height: 48, fontSize: 28, padding: 0 }}
                onClick={() => setShowModal(true)}
                aria-label="Add Diary Entry"
              >
                Add Entry
              </Button>
            </div>
          </div>

          {/* FILTER BAR */}
          <Card className="mb-4 shadow-sm">
            <Card.Body>
              <Row className="align-items-center">
                <Col md={6}>
                  <strong>Metrics</strong>
                  <div className="d-flex flex-wrap gap-2 mt-2">
                    {chartDataUpdated.datasets.map((ds) => (
                      <Badge
                        key={ds.label}
                        bg={visibleMetrics.includes(ds.label) ? "primary" : "secondary"}
                        style={{ cursor: "pointer" }}
                        onClick={() =>
                          setVisibleMetrics((prev) =>
                            prev.includes(ds.label)
                              ? prev.filter((l) => l !== ds.label)
                              : [...prev, ds.label]
                          )
                        }
                      >
                        {ds.label}
                      </Badge>
                    ))}
                  </div>
                </Col>

                <Col md={6} className="text-md-end mt-3 mt-md-0">
                  <Form.Select
                    style={{ maxWidth: "180px", display: "inline-block" }}
                    value={range}
                    onChange={(e) => setRange(e.target.value)}
                  >
                    <option value="ALL">All Time</option>
                    <option value="7D">Last 7 Days</option>
                    <option value="30D">Last 30 Days</option>
                  </Form.Select>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* MAIN CHART */}
          <Card className="shadow-sm mb-4">
            <Card.Body>
              <Card.Title className="fw-bold mb-3">📊 Health Trends</Card.Title>
              <Line
                data={chartData}
                options={{
                  responsive: true,
                  interaction: { mode: "index", intersect: false },
                  plugins: { legend: { position: "bottom" } },
                }}
              />
            </Card.Body>
          </Card>

          {/* INSIGHTS */}
          <Row className="g-4 mb-4">
            <Col>
              <Card className="shadow-sm">
                <Card.Body>
                  <Card.Title className="fw-bold mb-3">🧠 Smart Insights</Card.Title>
                  {insights.map((insight, idx) => (
                    <p key={idx} className="mb-2">
                      {insight}
                    </p>
                  ))}
                </Card.Body>
              </Card>
            </Col>

            {/* <Col md={4}>
              <Card
                className="shadow-sm border-0"
                style={{
                  background: "linear-gradient(135deg, #7F57FF, #6A34FF)",
                  color: "white",
                }}
              >
                <Card.Body>
                  <h5 className="fw-bold mb-3">✨ AI Summary</h5>
                  <p>
                    Your activity levels and hydration are stable. Improving sleep
                    consistency may enhance overall health.
                  </p>
                  <Button variant="light" size="sm">
                    Regenerate Summary
                  </Button>
                </Card.Body>
              </Card>
            </Col> */}
          </Row>
        </div>
      </div>
    );
  };

  return (
    <div className='card'>
      {/* <h2>Dashboard</h2> */}
      <AuthenticatedHeader />
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Add Diary Entry</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <DiaryEntryForm onEntryAdded={handleNewEntry} />
        </Modal.Body>
      </Modal>
      {loading && <p>Loading chart...</p>}
      <div className="charts-grid">{chartData && renderCharts()}</div>
       <div className='container'>
        <Row className="g-4 mb-4">
            <Col>
              <Card className="shadow-sm">
                <Card.Body>
                  <Card.Title className="fw-bold mb-3">Your Personalized Summary</Card.Title>
                  {summary ? <p>{summary}</p> : <p>Loading summary...</p>}
                </Card.Body>
              </Card>
            </Col>
        </Row>
       </div>
    </div>
  );
}

export default Dashboard;