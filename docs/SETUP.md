# PC Repair Hub Setup Guide

## Prerequisites

- **Go 1.21+** - [Download Go](https://golang.org/dl/)
- **MySQL 8.0+** - [Download MySQL](https://dev.mysql.com/downloads/)
- **Web Browser** - Modern browser with JavaScript support

## Installation Steps

### 1. Database Setup

1. **Install MySQL** and start the service
2. **Create the database**:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
3. **Verify installation**:
   ```sql
   USE pc_repair_hub;
   SHOW TABLES;
   SELECT COUNT(*) FROM customers;
   ```

### 2. Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install Go dependencies**:
   ```bash
   go mod tidy
   ```

3. **Configure environment** (optional):
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. **Run the server**:
   ```bash
   go run main.go
   ```

   The API server will start on `http://localhost:8080`

### 3. Frontend Setup

1. **Open the frontend**:
   - **Option A**: Open `frontend/index.html` directly in your browser
   - **Option B**: Use a local HTTP server:
     ```bash
     # Using Python
     cd frontend
     python -m http.server 3000
     
     # Using Node.js (if you have http-server installed)
     cd frontend
     npx http-server -p 3000
     ```

2. **Access the application**:
   - Direct file: `file:///path/to/frontend/index.html`
   - HTTP server: `http://localhost:3000`

## Configuration

### Database Configuration

The application uses these environment variables (with defaults):

```bash
DB_HOST=localhost      # Database host
DB_PORT=3306          # Database port
DB_USER=root          # Database username
DB_PASSWORD=          # Database password (empty by default)
DB_NAME=pc_repair_hub # Database name
```

### API Configuration

```bash
PORT=8080             # API server port
```

## Verification

### 1. Test Database Connection
```bash
cd backend
go run main.go
```
Look for: `PC Repair Hub API server starting on port 8080`

### 2. Test API Endpoints
```bash
# Get dashboard stats
curl http://localhost:8080/api/dashboard/stats

# Get all orders
curl http://localhost:8080/api/orders

# Get all customers
curl http://localhost:8080/api/customers
```

### 3. Test Frontend
1. Open the frontend in your browser
2. Check that the dashboard loads with sample data
3. Try creating a new order
4. Verify the data appears in the orders list

## Troubleshooting

### Common Issues

**Database Connection Failed**
- Verify MySQL is running: `sudo systemctl status mysql`
- Check credentials in environment variables
- Ensure database exists: `SHOW DATABASES;`

**Port Already in Use**
- Change the PORT environment variable
- Kill existing process: `lsof -ti:8080 | xargs kill`

**CORS Issues**
- Ensure you're accessing the frontend via HTTP (not file://)
- Check that the API server is running on the correct port

**Go Module Issues**
```bash
cd backend
go clean -modcache
go mod download
go mod tidy
```

### Development Tips

**Auto-restart Backend** (using air):
```bash
go install github.com/cosmtrek/air@latest
cd backend
air
```

**Database Reset**:
```bash
mysql -u root -p -e "DROP DATABASE pc_repair_hub;"
mysql -u root -p < database/schema.sql
```

**View Logs**:
- Backend logs appear in the terminal where you ran `go run main.go`
- Frontend logs appear in browser developer console (F12)

## Production Deployment

For production deployment, consider:

1. **Environment Variables**: Use proper environment variable management
2. **Database Security**: Create dedicated database user with limited permissions
3. **HTTPS**: Use reverse proxy (nginx) with SSL certificates
4. **Process Management**: Use systemd or similar for service management
5. **Monitoring**: Add logging and monitoring solutions

## Next Steps

- Explore the API documentation in `docs/API.md`
- Customize the frontend styling in `frontend/styles.css`
- Add new features by extending the Go backend
- Set up automated backups for the MySQL database