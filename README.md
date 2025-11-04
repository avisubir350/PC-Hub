# PC Repair Hub

**Operational Excellence, Engineered for Speed**

A modern, secure, and lightning-fast management system for tech repair shops. Built with enterprise-grade technology to handle high-volume transactions, ensure maximum security, and deliver real-time operational transparency.

## Tech Stack

- **Backend**: Go (Golang) for high-performance concurrent processing
- **Database**: MySQL for data integrity and scale
- **Frontend**: HTML, CSS, JavaScript for intuitive user experiences
- **Architecture**: RESTful API with real-time dashboard capabilities

## Features

- Real-time operational dashboard
- Streamlined service order creation
- Secure customer data management
- Activity feed and status tracking
- Multi-device responsive design

## Quick Start

1. **Backend Setup**:
   ```bash
   cd backend
   go mod tidy
   go run main.go
   ```

2. **Database Setup**:
   ```bash
   mysql -u root -p < database/schema.sql
   ```

3. **Frontend**:
   Open `frontend/index.html` in your browser or serve via HTTP server

## Project Structure

```
pc-repair-hub/
├── backend/           # Go backend services
├── frontend/          # HTML/CSS/JS frontend
├── database/          # MySQL schemas and migrations
└── docs/             # Documentation
```