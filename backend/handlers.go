package main

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"strconv"
	"time"

	"github.com/gorilla/mux"
)

type Handlers struct {
	DB *sql.DB
}

// GetOrders retrieves all orders with optional status filter
func (h *Handlers) GetOrders(w http.ResponseWriter, r *http.Request) {
	status := r.URL.Query().Get("status")
	
	query := `
		SELECT o.id, o.customer_id, c.name as customer_name, o.device_type, 
		       o.device_model, o.issue, o.services, o.status, o.priority,
		       o.estimated_cost, o.actual_cost, o.estimated_time, 
		       o.technician_notes, o.created_at, o.updated_at
		FROM orders o
		JOIN customers c ON o.customer_id = c.id`
	
	args := []interface{}{}
	if status != "" {
		query += " WHERE o.status = ?"
		args = append(args, status)
	}
	
	query += " ORDER BY o.created_at DESC"

	rows, err := h.DB.Query(query, args...)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var orders []Order
	for rows.Next() {
		var order Order
		err := rows.Scan(
			&order.ID, &order.CustomerID, &order.CustomerName,
			&order.DeviceType, &order.DeviceModel, &order.Issue,
			&order.Services, &order.Status, &order.Priority,
			&order.EstimatedCost, &order.ActualCost, &order.EstimatedTime,
			&order.TechnicianNotes, &order.CreatedAt, &order.UpdatedAt,
		)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		orders = append(orders, order)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(orders)
}

// CreateOrder creates a new repair order
func (h *Handlers) CreateOrder(w http.ResponseWriter, r *http.Request) {
	var order Order
	if err := json.NewDecoder(r.Body).Decode(&order); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	query := `
		INSERT INTO orders (customer_id, device_type, device_model, issue, 
		                   services, status, priority, estimated_cost, estimated_time)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`

	result, err := h.DB.Exec(query,
		order.CustomerID, order.DeviceType, order.DeviceModel,
		order.Issue, order.Services, "pending_diagnostic",
		order.Priority, order.EstimatedCost, order.EstimatedTime,
	)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	id, _ := result.LastInsertId()
	order.ID = int(id)
	order.Status = "pending_diagnostic"
	order.CreatedAt = time.Now()

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(order)
}
//
 UpdateOrder updates an existing order
func (h *Handlers) UpdateOrder(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	id, err := strconv.Atoi(vars["id"])
	if err != nil {
		http.Error(w, "Invalid order ID", http.StatusBadRequest)
		return
	}

	var order Order
	if err := json.NewDecoder(r.Body).Decode(&order); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	query := `
		UPDATE orders 
		SET status = ?, priority = ?, estimated_cost = ?, actual_cost = ?,
		    estimated_time = ?, technician_notes = ?, updated_at = NOW()
		WHERE id = ?`

	_, err = h.DB.Exec(query,
		order.Status, order.Priority, order.EstimatedCost,
		order.ActualCost, order.EstimatedTime, order.TechnicianNotes, id,
	)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	order.ID = id
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(order)
}

// DeleteOrder deletes an order
func (h *Handlers) DeleteOrder(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	id, err := strconv.Atoi(vars["id"])
	if err != nil {
		http.Error(w, "Invalid order ID", http.StatusBadRequest)
		return
	}

	_, err = h.DB.Exec("DELETE FROM orders WHERE id = ?", id)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

// GetDashboardStats retrieves dashboard statistics
func (h *Handlers) GetDashboardStats(w http.ResponseWriter, r *http.Request) {
	var stats DashboardStats

	// Get order counts by status
	err := h.DB.QueryRow(`
		SELECT 
			COUNT(CASE WHEN status != 'completed' AND status != 'cancelled' THEN 1 END) as total_open,
			COUNT(CASE WHEN status = 'ready_for_delivery' THEN 1 END) as ready_delivery,
			COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress,
			COUNT(CASE WHEN status = 'pending_diagnostic' THEN 1 END) as pending_diagnostic
		FROM orders
	`).Scan(&stats.TotalOpenOrders, &stats.ReadyForDelivery, &stats.InProgress, &stats.PendingDiagnostic)

	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	// Get revenue and completed today
	h.DB.QueryRow(`
		SELECT 
			COALESCE(SUM(CASE WHEN status = 'completed' THEN actual_cost END), 0) as total_revenue,
			COUNT(CASE WHEN status = 'completed' AND DATE(updated_at) = CURDATE() THEN 1 END) as completed_today
		FROM orders
	`).Scan(&stats.TotalRevenue, &stats.CompletedToday)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(stats)
}

// GetCustomers retrieves all customers
func (h *Handlers) GetCustomers(w http.ResponseWriter, r *http.Request) {
	rows, err := h.DB.Query("SELECT id, name, email, phone, address, created_at, updated_at FROM customers ORDER BY name")
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var customers []Customer
	for rows.Next() {
		var customer Customer
		err := rows.Scan(&customer.ID, &customer.Name, &customer.Email, 
			&customer.Phone, &customer.Address, &customer.CreatedAt, &customer.UpdatedAt)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		customers = append(customers, customer)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(customers)
}

// CreateCustomer creates a new customer
func (h *Handlers) CreateCustomer(w http.ResponseWriter, r *http.Request) {
	var customer Customer
	if err := json.NewDecoder(r.Body).Decode(&customer); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	query := "INSERT INTO customers (name, email, phone, address) VALUES (?, ?, ?, ?)"
	result, err := h.DB.Exec(query, customer.Name, customer.Email, customer.Phone, customer.Address)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	id, _ := result.LastInsertId()
	customer.ID = int(id)
	customer.CreatedAt = time.Now()

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(customer)
}