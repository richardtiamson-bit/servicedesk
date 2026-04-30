const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from React build
app.use(express.static(path.join(__dirname, '../client/build')));

// File-based storage for tickets
const TICKETS_FILE = path.join(__dirname, 'tickets.json');

// Load tickets from file
let tickets = [];
try {
  if (fs.existsSync(TICKETS_FILE)) {
    const data = fs.readFileSync(TICKETS_FILE, 'utf8');
    tickets = JSON.parse(data);
    console.log(`Loaded ${tickets.length} tickets from file`);
  } else {
    // Create initial tickets if file doesn't exist
    tickets = [
      {
        id: uuidv4(),
        referenceNumber: 'REF-001',
        department: 'IT Department',
        name: 'John Smith',
        problemScope: 'Users are unable to log in to the system with their credentials. The login page seems to be stuck on loading.',
        actionTaken: 'Investigating authentication server logs',
        dateCompleted: '',
        priority: 'high',
        status: 'open',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: uuidv4(),
        referenceNumber: 'REF-002',
        department: 'Administration',
        name: 'Jane Doe',
        problemScope: 'The main office printer is not responding to print jobs. Need to check connection and restart if necessary.',
        actionTaken: 'Restarted printer, testing connectivity',
        dateCompleted: '',
        priority: 'medium',
        status: 'in-progress',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 43200000).toISOString()
      },
      {
        id: uuidv4(),
        referenceNumber: 'REF-003',
        department: 'Design Team',
        name: 'Mike Johnson',
        problemScope: 'Request to update Adobe Creative Suite to the latest version for the design team.',
        actionTaken: 'License approved, scheduling installation',
        dateCompleted: '2024-04-25',
        priority: 'low',
        status: 'resolved',
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        updatedAt: new Date(Date.now() - 86400000).toISOString()
      }
    ];
    saveTickets();
  }
} catch (error) {
  console.error('Error loading tickets:', error);
  tickets = [];
}

// Save tickets to file
function saveTickets() {
  try {
    fs.writeFileSync(TICKETS_FILE, JSON.stringify(tickets, null, 2));
    console.log('Tickets saved to file');
  } catch (error) {
    console.error('Error saving tickets:', error);
  }
}

// API Routes

// GET all tickets
app.get('/api/tickets', (req, res) => {
  try {
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

// GET single ticket
app.get('/api/tickets/:id', (req, res) => {
  try {
    const ticket = tickets.find(t => t.id === req.params.id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    res.json(ticket);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch ticket' });
  }
});

// POST new ticket
app.post('/api/tickets', (req, res) => {
  try {
    const { referenceNumber, department, name, problemScope, actionTaken, dateCompleted, priority } = req.body;
    
    if (!referenceNumber || !department || !name || !problemScope) {
      return res.status(400).json({ error: 'Reference Number, Department, Name, and Problem Scope are required' });
    }

    const newTicket = {
      id: uuidv4(),
      referenceNumber,
      department,
      name,
      problemScope,
      actionTaken: actionTaken || '',
      dateCompleted: dateCompleted || '',
      priority: priority || 'medium',
      status: 'open',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    tickets.push(newTicket);
    saveTickets();
    res.status(201).json(newTicket);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create ticket' });
  }
});

// PUT update ticket
app.put('/api/tickets/:id', (req, res) => {
  try {
    const { status, priority, referenceNumber, department, name, problemScope, actionTaken, dateCompleted } = req.body;
    const ticketIndex = tickets.findIndex(t => t.id === req.params.id);
    
    if (ticketIndex === -1) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const updatedTicket = {
      ...tickets[ticketIndex],
      ...(status && { status }),
      ...(priority && { priority }),
      ...(referenceNumber !== undefined && { referenceNumber }),
      ...(department !== undefined && { department }),
      ...(name !== undefined && { name }),
      ...(problemScope !== undefined && { problemScope }),
      ...(actionTaken !== undefined && { actionTaken }),
      ...(dateCompleted !== undefined && { dateCompleted }),
      updatedAt: new Date().toISOString()
    };

    tickets[ticketIndex] = updatedTicket;
    saveTickets();
    res.json(updatedTicket);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update ticket' });
  }
});

// DELETE ticket
app.delete('/api/tickets/:id', (req, res) => {
  try {
    const ticketIndex = tickets.findIndex(t => t.id === req.params.id);
    
    if (ticketIndex === -1) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    tickets.splice(ticketIndex, 1);
    saveTickets();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete ticket' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// Serve React app for all non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Service Desk API server running on http://localhost:${PORT}`);
  console.log(`Also accessible on network: http://192.168.1.7:${PORT}`);
  console.log('Available endpoints:');
  console.log('  GET    /api/tickets        - Get all tickets');
  console.log('  GET    /api/tickets/:id    - Get single ticket');
  console.log('  POST   /api/tickets        - Create new ticket');
  console.log('  PUT    /api/tickets/:id    - Update ticket');
  console.log('  DELETE /api/tickets/:id    - Delete ticket');
  console.log('  GET    /api/health         - Health check');
});

module.exports = app;
