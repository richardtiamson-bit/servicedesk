import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom/client';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://192.168.1.7:5000/api';

function App() {
  const [view, setView] = useState('homepage');
  const [tickets, setTickets] = useState([]);
  const canvasRef = useRef(null);
  const [repairReportData, setRepairReportData] = useState({ date: '', name: '', department: '', company: '', problemCategory: '', remarks: '', recommendation: '', checkedBy: '' });
  const [savedRepairReports, setSavedRepairReports] = useState(() => {
    const saved = localStorage.getItem('savedRepairReports');
    return saved ? JSON.parse(saved) : [];
  });
  const [repairReportTab, setRepairReportTab] = useState('new');
  const [editingReportId, setEditingReportId] = useState(null);
  const [itEquipmentData, setItEquipmentData] = useState({ date: '', receivedFrom: '', department: '', company: '', itemCategory: '', remarks: '', receivedBy: '', notedBy: '' });
  const [equipmentItems, setEquipmentItems] = useState([{ equipmentName: '', brandModel: '', serialNumber: '', quantity: '', condition: '' }]);
  const [savedItEquipmentForms, setSavedItEquipmentForms] = useState(() => {
    const saved = localStorage.getItem('savedItEquipmentForms');
    return saved ? JSON.parse(saved) : [];
  });
  const [itEquipmentTab, setItEquipmentTab] = useState('new');
  const [editingFormId, setEditingFormId] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [editingTicket, setEditingTicket] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ referenceNumber: '', department: '', name: '', problemScope: '', actionTaken: '', dateCompleted: '', priority: 'medium' });
  const [loading, setLoading] = useState(true);
  const [adminFilter, setAdminFilter] = useState('all');
  const [printMonth, setPrintMonth] = useState(new Date().toISOString().slice(0, 7)); // Format: YYYY-MM
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  useEffect(() => {
    fetchTickets();
  }, []);

  useEffect(() => {
    localStorage.setItem('savedRepairReports', JSON.stringify(savedRepairReports));
  }, [savedRepairReports]);

  useEffect(() => {
    localStorage.setItem('savedItEquipmentForms', JSON.stringify(savedItEquipmentForms));
  }, [savedItEquipmentForms]);

  useEffect(() => {
    if (view === 'homepage' && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      let animationFrameId;

      const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };

      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);

      const particles = [];
      const particleCount = 80;
      const connectionDistance = 150;

      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          radius: Math.random() * 2 + 1
        });
      }

      const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach((particle, i) => {
          particle.x += particle.vx;
          particle.y += particle.vy;

          if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
          if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(0, 255, 255, 0.8)';
          ctx.fill();

          particles.slice(i + 1).forEach(otherParticle => {
            const dx = particle.x - otherParticle.x;
            const dy = particle.y - otherParticle.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < connectionDistance) {
              ctx.beginPath();
              ctx.moveTo(particle.x, particle.y);
              ctx.lineTo(otherParticle.x, otherParticle.y);
              const opacity = (1 - distance / connectionDistance) * 0.5;
              ctx.strokeStyle = `rgba(0, 255, 255, ${opacity})`;
              ctx.lineWidth = 0.5;
              ctx.stroke();
            }
          });
        });

        animationFrameId = requestAnimationFrame(animate);
      };

      animate();

      return () => {
        window.removeEventListener('resize', resizeCanvas);
        cancelAnimationFrame(animationFrameId);
      };
    }
  }, [view]);

  const fetchTickets = async () => {
    try {
      const response = await fetch(`${API_URL}/tickets`);
      const data = await response.json();
      const sortedData = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setTickets(sortedData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching tickets:', error);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const newTicket = await response.json();
      setTickets([...tickets, newTicket]);
      setShowForm(false);
      setFormData({ referenceNumber: '', department: '', name: '', problemScope: '', actionTaken: '', dateCompleted: '', priority: 'medium' });
    } catch (error) {
      console.error('Error creating ticket:', error);
    }
  };

  const handleSaveRepairReport = () => {
    if (editingReportId) {
      setSavedRepairReports(savedRepairReports.map(report => {
        if (report.id === editingReportId) {
          return {
            ...report,
            ...repairReportData,
            updatedAt: new Date().toISOString()
          };
        }
        return report;
      }));
      alert('Repair report updated successfully!');
      setEditingReportId(null);
    } else {
      const newReport = {
        id: Date.now(),
        ...repairReportData,
        createdAt: new Date().toISOString()
      };
      setSavedRepairReports([...savedRepairReports, newReport]);
      alert('Repair report saved successfully!');
    }
    setRepairReportData({ date: '', name: '', department: '', company: '', problemCategory: '', remarks: '', recommendation: '', checkedBy: '' });
  };

  const handleAddEquipmentRow = () => {
    setEquipmentItems([...equipmentItems, { equipmentName: '', brandModel: '', serialNumber: '', quantity: '', condition: '' }]);
  };

  const handleRemoveEquipmentRow = (index) => {
    if (equipmentItems.length > 1) {
      setEquipmentItems(equipmentItems.filter((_, i) => i !== index));
    } else {
      alert('At least one equipment item is required');
    }
  };

  const handleEquipmentItemChange = (index, field, value) => {
    const updatedItems = equipmentItems.map((item, i) => {
      if (i === index) {
        return { ...item, [field]: value };
      }
      return item;
    });
    setEquipmentItems(updatedItems);
  };

  const handleEdit = (ticket) => {
    setEditingTicket(ticket);
    setFormData({
      referenceNumber: ticket.referenceNumber,
      department: ticket.department,
      name: ticket.name,
      problemScope: ticket.problemScope,
      actionTaken: ticket.actionTaken,
      dateCompleted: ticket.dateCompleted,
      priority: ticket.priority
    });
    setShowForm(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/tickets/${editingTicket.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const updatedTicket = await response.json();
      setTickets(tickets.map(t => t.id === editingTicket.id ? updatedTicket : t));
      setShowForm(false);
      setEditingTicket(null);
      setFormData({ referenceNumber: '', department: '', name: '', problemScope: '', actionTaken: '', dateCompleted: '', priority: 'medium' });
    } catch (error) {
      console.error('Error updating ticket:', error);
    }
  };

  const handleStatusChange = async (ticketId, newStatus) => {
    try {
      const response = await fetch(`${API_URL}/tickets/${ticketId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const updatedTicket = await response.json();
      setTickets(tickets.map(t => t.id === ticketId ? updatedTicket : t));
      setSelectedTicket(updatedTicket);
    } catch (error) {
      console.error('Error updating ticket:', error);
    }
  };

  const handleDelete = async (ticketId) => {
    if (!window.confirm('Are you sure you want to delete this ticket?')) return;
    try {
      await fetch(`${API_URL}/tickets/${ticketId}`, { method: 'DELETE' });
      setTickets(tickets.filter(t => t.id !== ticketId));
      setSelectedTicket(null);
    } catch (error) {
      console.error('Error deleting ticket:', error);
    }
  };

  const getFilteredTicketsForPrint = () => {
    let filtered = tickets;
    if (printMonth) {
      filtered = tickets.filter(ticket => {
        const ticketDate = new Date(ticket.createdAt);
        const ticketMonth = ticketDate.toISOString().slice(0, 7);
        return ticketMonth === printMonth;
      });
    }
    return filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  };

  const getPaginatedTickets = () => {
    let filtered = tickets.filter(ticket => adminFilter === 'all' || ticket.status === adminFilter);
    const sorted = filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return sorted.slice(startIndex, endIndex);
  };

  const getTotalPages = () => {
    let filtered = tickets.filter(ticket => adminFilter === 'all' || ticket.status === adminFilter);
    return Math.ceil(filtered.length / itemsPerPage);
  };

  const handlePrint = () => {
    window.print();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return '#dc2626';
      case 'in-progress': return '#f59e0b';
      case 'resolved': return '#16a34a';
      case 'closed': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#dc2626';
      case 'medium': return '#f59e0b';
      case 'low': return '#16a34a';
      default: return '#6b7280';
    }
  };

  return (
    <div className="app">
      {view !== 'homepage' && view !== 'repair-report' && view !== 'it-equipment' && (
        <header className="header">
          <h1>🎫 Service Desk Portal</h1>
        </header>
      )}

      <main className="main">
        {view === 'homepage' ? (
          <>
            <div className="plexus-bg">
              <canvas ref={canvasRef} className="plexus-canvas"></canvas>
            </div>
            <div className="homepage">
              <h1 className="homepage-title">IT Management System</h1>
              <div className="homepage-content">
                <div className="homepage-icon" onClick={() => setView('admin')}>
                  <div className="icon-circle">
                    <svg className="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                      <polyline points="14 2 14 8 20 8"></polyline>
                      <line x1="16" y1="13" x2="8" y2="13"></line>
                      <line x1="16" y1="17" x2="8" y2="17"></line>
                      <polyline points="10 9 9 9 8 9"></polyline>
                    </svg>
                  </div>
                  <h2>Servicedesk Request</h2>
                </div>
                <div className="homepage-icon" onClick={() => setView('repair-report')}>
                  <div className="icon-circle">
                    <svg className="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>
                    </svg>
                  </div>
                  <h2>Servicedesk Repair Report</h2>
                </div>
                <div className="homepage-icon" onClick={() => setView('it-equipment')}>
                  <div className="icon-circle">
                    <svg className="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                      <line x1="8" y1="21" x2="16" y2="21"></line>
                      <line x1="12" y1="17" x2="12" y2="21"></line>
                    </svg>
                  </div>
                  <h2>IT Equipment Receiving Form</h2>
                </div>
              </div>
            </div>
          </>
        ) : view === 'repair-report' ? (
          <div className="repair-report">
            <div className="repair-report-content">
              <div className="page-header">
                <button type="button" className="btn-back" onClick={() => { setView('homepage'); setEditingReportId(null); }}>← Back</button>
                <h2>Servicedesk Repair Report</h2>
              </div>
              <div className="repair-tabs">
                <button className={repairReportTab === 'new' ? 'active' : ''} onClick={() => setRepairReportTab('new')}>New Report</button>
                <button className={repairReportTab === 'saved' ? 'active' : ''} onClick={() => setRepairReportTab('saved')}>Saved Reports</button>
              </div>
              {repairReportTab === 'new' ? (
                <form className="repair-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Date:</label>
                    <input
                      type="date"
                      value={repairReportData.date}
                      onChange={(e) => setRepairReportData({ ...repairReportData, date: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Name:</label>
                    <input
                      type="text"
                      value={repairReportData.name}
                      onChange={(e) => setRepairReportData({ ...repairReportData, name: e.target.value })}
                      placeholder="Enter name"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Department:</label>
                    <input
                      type="text"
                      value={repairReportData.department}
                      onChange={(e) => setRepairReportData({ ...repairReportData, department: e.target.value })}
                      placeholder="Enter department"
                    />
                  </div>
                  <div className="form-group">
                    <label>Company:</label>
                    <input
                      type="text"
                      value={repairReportData.company}
                      onChange={(e) => setRepairReportData({ ...repairReportData, company: e.target.value })}
                      placeholder="Enter company"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Problem Category:</label>
                  <select
                    value={repairReportData.problemCategory}
                    onChange={(e) => setRepairReportData({ ...repairReportData, problemCategory: e.target.value })}
                  >
                    <option value="">Select Problem Category</option>
                    <option value="Computer hardware">Computer hardware</option>
                    <option value="Computer Software">Computer Software</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Network">Network</option>
                    <option value="Others">Others</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Remarks:</label>
                  <textarea
                    value={repairReportData.remarks}
                    onChange={(e) => setRepairReportData({ ...repairReportData, remarks: e.target.value })}
                    placeholder="Enter remarks..."
                    rows="4"
                  />
                </div>
                <div className="form-group">
                  <label>Recommendation:</label>
                  <textarea
                    value={repairReportData.recommendation}
                    onChange={(e) => setRepairReportData({ ...repairReportData, recommendation: e.target.value })}
                    placeholder="Enter recommendation..."
                    rows="4"
                  />
                </div>
                <div className="form-group">
                  <label>Checked by:</label>
                  <input
                    type="text"
                    value={repairReportData.checkedBy}
                    onChange={(e) => setRepairReportData({ ...repairReportData, checkedBy: e.target.value })}
                    placeholder="Enter name"
                  />
                </div>
                <div className="form-actions">
                  <button type="button" className="btn-primary" onClick={handleSaveRepairReport}>💾 Save</button>
                  <button type="button" className="btn-primary" onClick={() => window.print()}>🖨️ Print</button>
                </div>
              </form>
              ) : (
                <div className="reports-list">
                  {savedRepairReports.length === 0 ? (
                    <p className="no-reports">No saved repair reports yet.</p>
                  ) : (
                    [...savedRepairReports].sort((a, b) => {
                      const dateA = new Date(a.updatedAt || a.createdAt);
                      const dateB = new Date(b.updatedAt || b.createdAt);
                      return dateB - dateA;
                    }).map(report => (
                      <div key={report.id} className="report-card">
                        <div className="report-header">
                          <h3>{report.name} - {report.company}</h3>
                          <span className="report-date">{new Date(report.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="report-details">
                          <p><strong>Date:</strong> {report.date}</p>
                          <p><strong>Department:</strong> {report.department}</p>
                          <p><strong>Problem Category:</strong> {report.problemCategory}</p>
                          <p><strong>Remarks:</strong> {report.remarks}</p>
                          <p><strong>Recommendation:</strong> {report.recommendation}</p>
                          <p><strong>Checked by:</strong> {report.checkedBy}</p>
                        </div>
                        <div className="report-actions">
                          <button className="btn-secondary" onClick={() => {
                            setRepairReportData(report);
                            setEditingReportId(report.id);
                            setRepairReportTab('new');
                          }}>Edit</button>
                          <button className="btn-secondary" onClick={() => {
                            if (window.confirm('Are you sure you want to delete this report?')) {
                              setSavedRepairReports(savedRepairReports.filter(r => r.id !== report.id));
                            }
                          }}>Delete</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        ) : view === 'it-equipment' ? (
          <div className="repair-report">
            <div className="repair-report-content">
              <div className="page-header">
                <button type="button" className="btn-back" onClick={() => { setView('homepage'); setEditingFormId(null); }}>← Back</button>
                <h2>IT Equipment Receiving Form</h2>
              </div>
              <div className="repair-tabs">
                <button className={itEquipmentTab === 'new' ? 'active' : ''} onClick={() => setItEquipmentTab('new')}>New Form</button>
                <button className={itEquipmentTab === 'saved' ? 'active' : ''} onClick={() => setItEquipmentTab('saved')}>Saved Forms</button>
              </div>
              {itEquipmentTab === 'new' ? (
                <form className="repair-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Date:</label>
                      <input
                        type="date"
                        value={itEquipmentData.date}
                        onChange={(e) => setItEquipmentData({ ...itEquipmentData, date: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Received From:</label>
                      <input
                        type="text"
                        value={itEquipmentData.receivedFrom}
                        onChange={(e) => setItEquipmentData({ ...itEquipmentData, receivedFrom: e.target.value })}
                        placeholder="Enter name"
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Department:</label>
                      <input
                        type="text"
                        value={itEquipmentData.department}
                        onChange={(e) => setItEquipmentData({ ...itEquipmentData, department: e.target.value })}
                        placeholder="Enter department"
                      />
                    </div>
                    <div className="form-group">
                      <label>Company:</label>
                      <input
                        type="text"
                        value={itEquipmentData.company}
                        onChange={(e) => setItEquipmentData({ ...itEquipmentData, company: e.target.value })}
                        placeholder="Enter company"
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Item Category:</label>
                      <select
                        value={itEquipmentData.itemCategory}
                        onChange={(e) => setItEquipmentData({ ...itEquipmentData, itemCategory: e.target.value })}
                      >
                        <option value="">Select category</option>
                        <option value="Laptop/Desktop">Laptop/Desktop</option>
                        <option value="Monitor">Monitor</option>
                        <option value="Mobile/Tablet">Mobile/Tablet</option>
                        <option value="CCTV/IP Camera">CCTV/IP Camera</option>
                        <option value="Peripherals">Peripherals</option>
                      </select>
                    </div>
                  </div>
                  <div className="equipment-table-container">
                    <table className="equipment-table">
                      <thead>
                        <tr>
                          <th>Equipment Name</th>
                          <th>Brand/Model</th>
                          <th>Serial Number</th>
                          <th>Quantity</th>
                          <th>Condition</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {equipmentItems.map((item, index) => (
                          <tr key={index}>
                            <td>
                              <input
                                type="text"
                                value={item.equipmentName}
                                onChange={(e) => handleEquipmentItemChange(index, 'equipmentName', e.target.value)}
                                placeholder="Enter equipment name"
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                value={item.brandModel}
                                onChange={(e) => handleEquipmentItemChange(index, 'brandModel', e.target.value)}
                                placeholder="Enter brand/model"
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                value={item.serialNumber}
                                onChange={(e) => handleEquipmentItemChange(index, 'serialNumber', e.target.value)}
                                placeholder="Enter serial number"
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                value={item.quantity}
                                onChange={(e) => handleEquipmentItemChange(index, 'quantity', e.target.value)}
                                placeholder="Enter quantity"
                              />
                            </td>
                            <td>
                              <select
                                value={item.condition}
                                onChange={(e) => handleEquipmentItemChange(index, 'condition', e.target.value)}
                              >
                                <option value="">Select condition</option>
                                <option value="New">New</option>
                                <option value="Good">Good</option>
                                <option value="Fair">Fair</option>
                                <option value="Poor">Poor</option>
                                <option value="Damaged">Damaged</option>
                              </select>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="btn-remove-row"
                                onClick={() => handleRemoveEquipmentRow(index)}
                                disabled={equipmentItems.length === 1}
                              >
                                ✕
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <button
                      type="button"
                      className="btn-add-row"
                      onClick={handleAddEquipmentRow}
                    >
                      + Add Item
                    </button>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Remarks:</label>
                      <textarea
                        value={itEquipmentData.remarks}
                        onChange={(e) => setItEquipmentData({ ...itEquipmentData, remarks: e.target.value })}
                        placeholder="Enter remarks"
                        rows="3"
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Received By:</label>
                      <input
                        type="text"
                        value={itEquipmentData.receivedBy}
                        onChange={(e) => setItEquipmentData({ ...itEquipmentData, receivedBy: e.target.value })}
                        placeholder="Enter name"
                      />
                    </div>
                    <div className="form-group">
                      <label>Noted By:</label>
                      <input
                        type="text"
                        value={itEquipmentData.notedBy}
                        onChange={(e) => setItEquipmentData({ ...itEquipmentData, notedBy: e.target.value })}
                        placeholder="Enter name"
                      />
                    </div>
                  </div>
                  <div className="form-actions">
                    <button type="button" className="btn-primary" onClick={() => {
                      if (editingFormId) {
                        setSavedItEquipmentForms(savedItEquipmentForms.map(form => {
                          if (form.id === editingFormId) {
                            return {
                              ...form,
                              ...itEquipmentData,
                              equipmentItems: equipmentItems,
                              updatedAt: new Date().toISOString()
                            };
                          }
                          return form;
                        }));
                        alert('IT Equipment Form updated successfully!');
                        setEditingFormId(null);
                      } else {
                        const newForm = {
                          id: Date.now(),
                          ...itEquipmentData,
                          equipmentItems: equipmentItems,
                          createdAt: new Date().toISOString()
                        };
                        setSavedItEquipmentForms([...savedItEquipmentForms, newForm]);
                        alert('IT Equipment Form saved successfully!');
                      }
                      setItEquipmentData({ date: '', receivedFrom: '', department: '', company: '', itemCategory: '', remarks: '', receivedBy: '', notedBy: '' });
                      setEquipmentItems([{ equipmentName: '', brandModel: '', serialNumber: '', quantity: '', condition: '' }]);
                    }}>💾 Save</button>
                    <button type="button" className="btn-primary" onClick={() => window.print()}>🖨️ Print</button>
                  </div>
                </form>
              ) : (
                <div className="reports-list">
                  {savedItEquipmentForms.length === 0 ? (
                    <p className="no-reports">No saved IT Equipment forms yet.</p>
                  ) : (
                    [...savedItEquipmentForms].sort((a, b) => {
                      const dateA = new Date(a.updatedAt || a.createdAt);
                      const dateB = new Date(b.updatedAt || b.createdAt);
                      return dateB - dateA;
                    }).map(form => (
                      <div key={form.id} className="report-card">
                        <div className="report-header">
                          <h3>{form.itemCategory} - {form.receivedFrom}</h3>
                          <span className="report-date">{new Date(form.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="report-details">
                          <p><strong>Date:</strong> {form.date}</p>
                          <p><strong>Received From:</strong> {form.receivedFrom}</p>
                          <p><strong>Department:</strong> {form.department}</p>
                          <p><strong>Company:</strong> {form.company}</p>
                          <p><strong>Item Category:</strong> {form.itemCategory}</p>
                          <div className="equipment-items-list">
                            <strong>Equipment Items:</strong>
                            {form.equipmentItems && form.equipmentItems.map((item, idx) => (
                              <div key={idx} className="equipment-item-mini">
                                <p>• {item.equipmentName} - {item.brandModel} (Qty: {item.quantity}, Condition: {item.condition})</p>
                              </div>
                            ))}
                          </div>
                          <p><strong>Remarks:</strong> {form.remarks}</p>
                          <p><strong>Received By:</strong> {form.receivedBy}</p>
                          <p><strong>Noted By:</strong> {form.notedBy}</p>
                        </div>
                        <div className="report-actions">
                          <button className="btn-secondary" onClick={() => {
                            setItEquipmentData({
                              date: form.date,
                              receivedFrom: form.receivedFrom,
                              department: form.department,
                              company: form.company,
                              itemCategory: form.itemCategory,
                              remarks: form.remarks,
                              receivedBy: form.receivedBy,
                              notedBy: form.notedBy
                            });
                            setEquipmentItems(form.equipmentItems || [{ equipmentName: '', brandModel: '', serialNumber: '', quantity: '', condition: '' }]);
                            setEditingFormId(form.id);
                            setItEquipmentTab('new');
                          }}>Edit</button>
                          <button className="btn-secondary" onClick={() => {
                            if (window.confirm('Are you sure you want to delete this form?')) {
                              setSavedItEquipmentForms(savedItEquipmentForms.filter(f => f.id !== form.id));
                            }
                          }}>Delete</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        ) : loading ? (
          <div className="loading">Loading tickets...</div>
        ) : (
          <>
            <div className="toolbar">
              <button className="btn-secondary" onClick={() => setView('homepage')}>← Back</button>
              <div className="toolbar-right">
                <button className={view === 'admin' ? 'btn-primary active' : 'btn-secondary'} onClick={() => setView('admin')}>Admin Dashboard</button>
                <button className={view === 'tickets' ? 'btn-primary active' : 'btn-secondary'} onClick={() => setView('tickets')}>Tickets</button>
                <button className="btn-primary" onClick={() => setShowForm(true)}>+ New Ticket</button>
              </div>
              <div className="stats">
                <span className="stat open">Open: {tickets.filter(t => t.status === 'open').length}</span>
                <span className="stat progress">In Progress: {tickets.filter(t => t.status === 'in-progress').length}</span>
                <span className="stat resolved">Resolved: {tickets.filter(t => t.status === 'resolved' || t.status === 'closed').length}</span>
              </div>
            </div>

            {showForm && (
              <div className="modal-overlay">
                <div className="modal">
                  <h2>{editingTicket ? 'Edit Ticket' : 'Create New Ticket'}</h2>
                  <form onSubmit={editingTicket ? handleUpdate : handleSubmit}>
                    <label>Reference No.</label>
                    <input
                      type="text"
                      placeholder="Enter reference number"
                      value={formData.referenceNumber}
                      onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                      required
                    />
                    <label>Department</label>
                    <input
                      type="text"
                      placeholder="Enter department"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      required
                    />
                    <label>Name</label>
                    <input
                      type="text"
                      placeholder="Enter name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                    <label>Problem Scope</label>
                    <textarea
                      placeholder="Describe the problem scope..."
                      value={formData.problemScope}
                      onChange={(e) => setFormData({ ...formData, problemScope: e.target.value })}
                      required
                    />
                    <label>Action Taken</label>
                    <textarea
                      placeholder="Describe actions taken..."
                      value={formData.actionTaken}
                      onChange={(e) => setFormData({ ...formData, actionTaken: e.target.value })}
                    />
                    <label>Date Completed</label>
                    <input
                      type="date"
                      value={formData.dateCompleted}
                      onChange={(e) => setFormData({ ...formData, dateCompleted: e.target.value })}
                    />
                    <label>Priority</label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    >
                      <option value="" disabled>Select Priority</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                    <div className="form-actions">
                      <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                      <button type="submit" className="btn-primary">Submit</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Simplified Admin Dashboard */}
            {view === 'admin' && (
              <div className="admin-dashboard">
                <div className="admin-header">
                  <h2>📊 Admin Dashboard</h2>
                  <div className="admin-filters">
                    <button
                      className={adminFilter === 'all' ? 'active' : ''}
                      onClick={() => { setAdminFilter('all'); setCurrentPage(1); }}
                    >
                      All ({tickets.length})
                    </button>
                    <button
                      className={adminFilter === 'open' ? 'active' : ''}
                      onClick={() => { setAdminFilter('open'); setCurrentPage(1); }}
                    >
                      Open ({tickets.filter(t => t.status === 'open').length})
                    </button>
                    <button
                      className={adminFilter === 'in-progress' ? 'active' : ''}
                      onClick={() => { setAdminFilter('in-progress'); setCurrentPage(1); }}
                    >
                      In Progress ({tickets.filter(t => t.status === 'in-progress').length})
                    </button>
                    <button
                      className={adminFilter === 'resolved' ? 'active' : ''}
                      onClick={() => { setAdminFilter('resolved'); setCurrentPage(1); }}
                    >
                      Resolved ({tickets.filter(t => t.status === 'resolved' || t.status === 'closed').length})
                    </button>
                  </div>
                  <div className="print-controls">
                    <input
                      type="month"
                      value={printMonth}
                      onChange={(e) => setPrintMonth(e.target.value)}
                      className="month-input"
                    />
                    <button className="btn-primary" onClick={handlePrint}>🖨 Print Summary</button>
                  </div>
                </div>
                <div className="admin-table">
                  <table>
                    <thead>
                      <tr>
                        <th className="col-ref">Ref #</th>
                        <th className="col-dept">Department</th>
                        <th className="col-name">Name</th>
                        <th className="col-scope">Problem Scope</th>
                        <th className="col-action">Action Taken</th>
                        <th className="col-status">Status</th>
                        <th className="col-date-completed">Date Completed</th>
                        <th className="col-priority">Priority</th>
                        <th className="col-created">Created</th>
                        <th className="col-actions">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getPaginatedTickets().map(ticket => (
                          <tr key={ticket.id}>
                            <td className="col-ref">{ticket.referenceNumber || '-'}</td>
                            <td className="col-dept">{ticket.department || '-'}</td>
                            <td className="col-name">{ticket.name || '-'}</td>
                            <td className="col-scope">{ticket.problemScope || '-'}</td>
                            <td className="col-action">{ticket.actionTaken || '-'}</td>
                            <td className="col-status">
                              <select
                                className="status-select"
                                value={ticket.status}
                                onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <option value="open">Open</option>
                                <option value="in-progress">In Progress</option>
                                <option value="resolved">Resolved</option>
                                <option value="closed">Closed</option>
                              </select>
                            </td>
                            <td className="col-date-completed">{ticket.dateCompleted || '-'}</td>
                            <td className="col-priority">
                              <span className="priority-badge" style={{ backgroundColor: getPriorityColor(ticket.priority) }}>
                                {ticket.priority}
                              </span>
                            </td>
                            <td className="col-created">{new Date(ticket.createdAt).toLocaleDateString()}</td>
                            <td className="col-actions">
                              <button
                                className="btn-icon view"
                                onClick={() => setSelectedTicket(ticket)}
                                title="View"
                              >
                                👁
                              </button>
                              <button
                                className="btn-icon edit"
                                onClick={() => handleEdit(ticket)}
                                title="Edit"
                              >
                                ✏
                              </button>
                              <button
                                className="btn-icon delete"
                                onClick={() => handleDelete(ticket.id)}
                                title="Delete"
                              >
                                🗑
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                  {tickets.filter(t => adminFilter === 'all' || t.status === adminFilter).length === 0 && (
                    <div className="empty-table">No tickets in this category</div>
                  )}
                  {tickets.filter(t => adminFilter === 'all' || t.status === adminFilter).length > 0 && (
                    <div className="pagination">
                      <button
                        className="btn-pagination"
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                      >
                        Previous
                      </button>
                      <span className="page-info">
                        Page {currentPage} of {getTotalPages()}
                      </span>
                      <button
                        className="btn-pagination"
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, getTotalPages()))}
                        disabled={currentPage === getTotalPages()}
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* User Ticket View */}
            {view === 'tickets' && (

            <div className="ticket-list">
              {tickets.length === 0 ? (
                <div className="empty-state">No tickets found. Create your first ticket!</div>
              ) : (
                tickets.map(ticket => (
                  <div key={ticket.id} className="ticket-card" onClick={() => setSelectedTicket(ticket)}>
                    <div className="ticket-header">
                      <h3>{ticket.referenceNumber}</h3>
                      <span className="priority" style={{ backgroundColor: getPriorityColor(ticket.priority) }}>{ticket.priority}</span>
                    </div>
                    <p className="ticket-desc">{ticket.department} - {ticket.name}</p>
                    <p className="ticket-desc">{ticket.problemScope.substring(0, 80)}...</p>
                    <div className="ticket-footer">
                      <span className="status" style={{ backgroundColor: getStatusColor(ticket.status) }}>{ticket.status}</span>
                      <span className="date">{new Date(ticket.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
            )}

            {selectedTicket && (
              <div className="modal-overlay">
                <div className="modal ticket-detail">
                  <h2>Ticket Details</h2>
                  <div className="detail-info">
                    <p><strong>ID:</strong> {selectedTicket.id}</p>
                    <p><strong>Reference No.:</strong> {selectedTicket.referenceNumber || 'N/A'}</p>
                    <p><strong>Department:</strong> {selectedTicket.department || 'N/A'}</p>
                    <p><strong>Name:</strong> {selectedTicket.name || 'N/A'}</p>
                    <p><strong>Priority:</strong> <span style={{ color: getPriorityColor(selectedTicket.priority) }}>{selectedTicket.priority}</span></p>
                    <p><strong>Status:</strong> <span style={{ color: getStatusColor(selectedTicket.status) }}>{selectedTicket.status}</span></p>
                    <p><strong>Date Completed:</strong> {selectedTicket.dateCompleted || 'Not completed'}</p>
                    <p><strong>Created:</strong> {new Date(selectedTicket.createdAt).toLocaleString()}</p>
                    <p><strong>Updated:</strong> {new Date(selectedTicket.updatedAt).toLocaleString()}</p>
                  </div>
                  <div className="detail-description">
                    <h4>Problem Scope</h4>
                    <p>{selectedTicket.problemScope}</p>
                  </div>
                  {selectedTicket.actionTaken && (
                    <div className="detail-description">
                      <h4>Action Taken</h4>
                      <p>{selectedTicket.actionTaken}</p>
                    </div>
                  )}
                  <div className="detail-actions">
                    <label>Change Status:</label>
                    <select
                      value={selectedTicket.status}
                      onChange={(e) => handleStatusChange(selectedTicket.id, e.target.value)}
                    >
                      <option value="open">Open</option>
                      <option value="in-progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>
                  <button className="btn-secondary" onClick={() => setSelectedTicket(null)}>Close</button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);