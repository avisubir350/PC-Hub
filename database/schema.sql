-- PC Repair Hub Database Schema
-- MySQL Database for repair shop management system

CREATE DATABASE IF NOT EXISTS pc_repair_hub;
USE pc_repair_hub;

-- Customers table
CREATE TABLE customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_phone (phone)
);

-- Orders table
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    device_type VARCHAR(100) NOT NULL,
    device_model VARCHAR(255),
    issue TEXT NOT NULL,
    services TEXT,
    status ENUM('pending_diagnostic', 'diagnosed', 'waiting_parts', 'in_progress', 'ready_for_delivery', 'completed', 'cancelled') DEFAULT 'pending_diagnostic',
    priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
    estimated_cost DECIMAL(10,2) DEFAULT 0.00,
    actual_cost DECIMAL(10,2) DEFAULT 0.00,
    estimated_time VARCHAR(50),
    technician_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    INDEX idx_status (status),
    INDEX idx_customer_id (customer_id),
    INDEX idx_created_at (created_at)
);

-- Activity logs table for tracking changes
CREATE TABLE activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT,
    action VARCHAR(100) NOT NULL,
    description TEXT,
    user_name VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    INDEX idx_order_id (order_id),
    INDEX idx_created_at (created_at)
);

-- Insert sample data
INSERT INTO customers (name, email, phone, address) VALUES
('John Smith', 'john.smith@email.com', '555-0101', '123 Main St, City, State 12345'),
('Sarah Johnson', 'sarah.j@email.com', '555-0102', '456 Oak Ave, City, State 12345'),
('Mike Wilson', 'mike.wilson@email.com', '555-0103', '789 Pine Rd, City, State 12345'),
('Lisa Brown', 'lisa.brown@email.com', '555-0104', '321 Elm St, City, State 12345');

INSERT INTO orders (customer_id, device_type, device_model, issue, services, status, priority, estimated_cost, estimated_time) VALUES
(1, 'Laptop', 'Dell XPS 13', 'Screen flickering and random shutdowns', 'Screen replacement, thermal paste application', 'in_progress', 'high', 250.00, '2-3 days'),
(2, 'Desktop', 'Custom Build', 'Won\'t boot, no display', 'Diagnostic, motherboard repair', 'pending_diagnostic', 'medium', 150.00, '1-2 days'),
(3, 'Smartphone', 'iPhone 12', 'Cracked screen, battery drains fast', 'Screen replacement, battery replacement', 'ready_for_delivery', 'medium', 180.00, '1 day'),
(4, 'Tablet', 'iPad Air', 'Charging port not working', 'Charging port replacement', 'diagnosed', 'low', 120.00, '2-3 days');

INSERT INTO activity_logs (order_id, action, description, user_name) VALUES
(1, 'status_update', 'Order status changed to in_progress', 'Tech Mike'),
(2, 'order_created', 'New repair order created', 'Front Desk'),
(3, 'status_update', 'Order status changed to ready_for_delivery', 'Tech Sarah'),
(4, 'diagnostic_complete', 'Diagnostic completed - charging port needs replacement', 'Tech Mike');