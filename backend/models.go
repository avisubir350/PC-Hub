package main

import (
	"time"
)

// Customer represents a customer in the system
type Customer struct {
	ID          int       `json:"id"`
	Name        string    `json:"name"`
	Email       string    `json:"email"`
	Phone       string    `json:"phone"`
	Address     string    `json:"address"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

// Order represents a repair order
type Order struct {
	ID              int       `json:"id"`
	CustomerID      int       `json:"customer_id"`
	CustomerName    string    `json:"customer_name"`
	DeviceType      string    `json:"device_type"`
	DeviceModel     string    `json:"device_model"`
	Issue           string    `json:"issue"`
	Services        string    `json:"services"`
	Status          string    `json:"status"`
	Priority        string    `json:"priority"`
	EstimatedCost   float64   `json:"estimated_cost"`
	ActualCost      float64   `json:"actual_cost"`
	EstimatedTime   string    `json:"estimated_time"`
	TechnicianNotes string    `json:"technician_notes"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
}

// DashboardStats represents dashboard statistics
type DashboardStats struct {
	TotalOpenOrders    int `json:"total_open_orders"`
	ReadyForDelivery   int `json:"ready_for_delivery"`
	InProgress         int `json:"in_progress"`
	PendingDiagnostic  int `json:"pending_diagnostic"`
	TotalRevenue       float64 `json:"total_revenue"`
	CompletedToday     int `json:"completed_today"`
}

// ActivityLog represents system activity
type ActivityLog struct {
	ID          int       `json:"id"`
	OrderID     int       `json:"order_id"`
	Action      string    `json:"action"`
	Description string    `json:"description"`
	UserName    string    `json:"user_name"`
	CreatedAt   time.Time `json:"created_at"`
}