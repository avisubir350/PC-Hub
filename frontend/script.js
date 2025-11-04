// PC Repair Hub - Frontend JavaScript
class PCRepairHub {
    constructor() {
        this.apiBase = 'http://localhost:8080/api';
        this.currentTab = 'dashboard';
        this.orders = [];
        this.customers = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadInitialData();
        this.updateOrderSummary();
    }

    setupEventListeners() {
        // Tab navigation
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // New order form
        const newOrderForm = document.getElementById('new-order-form');
        if (newOrderForm) {
            newOrderForm.addEventListener('submit', (e) => this.handleNewOrder(e));
        }

        // Service toggles for cost calculation
        document.querySelectorAll('.service-toggle input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', () => this.updateOrderSummary());
        });

        // Customer modal
        this.setupCustomerModal();

        // Status filter
        const statusFilter = document.getElementById('status-filter');
        if (statusFilter) {
            statusFilter.addEventListener('change', () => this.loadOrders());
        }

        // New customer button in order form
        const newCustomerBtn = document.getElementById('new-customer-btn');
        if (newCustomerBtn) {
            newCustomerBtn.addEventListener('click', () => this.showCustomerModal());
        }

        // Add customer button
        const addCustomerBtn = document.getElementById('add-customer-btn');
        if (addCustomerBtn) {
            addCustomerBtn.addEventListener('click', () => this.showCustomerModal());
        }
    }

    setupCustomerModal() {
        const modal = document.getElementById('customer-modal');
        const closeBtn = modal.querySelector('.close');
        const cancelBtn = document.getElementById('cancel-customer');
        const form = document.getElementById('customer-form');

        closeBtn.addEventListener('click', () => this.hideCustomerModal());
        cancelBtn.addEventListener('click', () => this.hideCustomerModal());
        
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.hideCustomerModal();
            }
        });

        form.addEventListener('submit', (e) => this.handleNewCustomer(e));
    }

    async loadInitialData() {
        await Promise.all([
            this.loadDashboardStats(),
            this.loadOrders(),
            this.loadCustomers()
        ]);
    }

    switchTab(tabName) {
        // Update active tab
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Show/hide tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');

        this.currentTab = tabName;

        // Load data for specific tabs
        if (tabName === 'dashboard') {
            this.loadDashboardStats();
        } else if (tabName === 'orders') {
            this.loadOrders();
        } else if (tabName === 'customers') {
            this.loadCustomers();
        }
    }

    async loadDashboardStats() {
        try {
            const response = await fetch(`${this.apiBase}/dashboard/stats`);
            const stats = await response.json();

            document.getElementById('total-open').textContent = stats.total_open_orders;
            document.getElementById('ready-delivery').textContent = stats.ready_for_delivery;
            document.getElementById('in-progress').textContent = stats.in_progress;
            document.getElementById('total-revenue').textContent = `$${stats.total_revenue.toFixed(2)}`;

            // Load recent orders for dashboard
            await this.loadRecentOrders();
        } catch (error) {
            console.error('Error loading dashboard stats:', error);
        }
    }

    async loadRecentOrders() {
        try {
            const response = await fetch(`${this.apiBase}/orders`);
            const orders = await response.json();
            
            // Show only open orders on dashboard
            const openOrders = orders.filter(order => 
                !['completed', 'cancelled'].includes(order.status)
            ).slice(0, 10);

            this.renderOrdersTable(openOrders, 'orders-tbody');
        } catch (error) {
            console.error('Error loading recent orders:', error);
        }
    }

    async loadOrders() {
        try {
            const statusFilter = document.getElementById('status-filter');
            const status = statusFilter ? statusFilter.value : '';
            
            let url = `${this.apiBase}/orders`;
            if (status) {
                url += `?status=${status}`;
            }

            const response = await fetch(url);
            this.orders = await response.json();
            
            this.renderOrdersTable(this.orders, 'all-orders-tbody');
        } catch (error) {
            console.error('Error loading orders:', error);
        }
    }

    renderOrdersTable(orders, tbodyId) {
        const tbody = document.getElementById(tbodyId);
        if (!tbody) return;

        tbody.innerHTML = '';

        if (orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; color: #7f8c8d;">No orders found</td></tr>';
            return;
        }

        orders.forEach(order => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>#${order.id}</td>
                <td>${order.customer_name}</td>
                <td>${order.device_type} ${order.device_model || ''}</td>
                <td>${tbodyId === 'orders-tbody' ? order.services : order.issue}</td>
                <td><span class="status-badge status-${order.status}">${this.formatStatus(order.status)}</span></td>
                <td><span class="status-badge priority-${order.priority}">${order.priority.toUpperCase()}</span></td>
                <td>$${order.estimated_cost.toFixed(2)}</td>
                ${tbodyId === 'all-orders-tbody' ? `<td>${new Date(order.created_at).toLocaleDateString()}</td>` : ''}
                <td>
                    <button class="btn-action" onclick="app.editOrder(${order.id})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    async loadCustomers() {
        try {
            const response = await fetch(`${this.apiBase}/customers`);
            this.customers = await response.json();
            
            this.renderCustomersTable();
            this.updateCustomerSelect();
        } catch (error) {
            console.error('Error loading customers:', error);
        }
    }

    renderCustomersTable() {
        const tbody = document.getElementById('customers-tbody');
        if (!tbody) return;

        tbody.innerHTML = '';

        this.customers.forEach(customer => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>#${customer.id}</td>
                <td>${customer.name}</td>
                <td>${customer.email || 'N/A'}</td>
                <td>${customer.phone || 'N/A'}</td>
                <td>${customer.address || 'N/A'}</td>
                <td>${new Date(customer.created_at).toLocaleDateString()}</td>
                <td>
                    <button class="btn-action" onclick="app.editCustomer(${customer.id})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    updateCustomerSelect() {
        const select = document.getElementById('customer-select');
        if (!select) return;

        select.innerHTML = '<option value="">Select Customer</option>';
        
        this.customers.forEach(customer => {
            const option = document.createElement('option');
            option.value = customer.id;
            option.textContent = `${customer.name} - ${customer.phone || customer.email || ''}`;
            select.appendChild(option);
        });
    }

    updateOrderSummary() {
        const checkboxes = document.querySelectorAll('.service-toggle input[type="checkbox"]:checked');
        const selectedServices = [];
        let totalCost = 0;

        checkboxes.forEach(checkbox => {
            selectedServices.push(checkbox.value);
            totalCost += parseFloat(checkbox.dataset.cost);
        });

        document.getElementById('selected-services').textContent = 
            selectedServices.length > 0 ? selectedServices.join(', ') : 'None';
        document.getElementById('estimated-total').textContent = `$${totalCost.toFixed(2)}`;
    }

    async handleNewOrder(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const selectedServices = [];
        let totalCost = 0;

        document.querySelectorAll('.service-toggle input[type="checkbox"]:checked').forEach(checkbox => {
            selectedServices.push(checkbox.value);
            totalCost += parseFloat(checkbox.dataset.cost);
        });

        const orderData = {
            customer_id: parseInt(document.getElementById('customer-select').value),
            device_type: document.getElementById('device-type').value,
            device_model: document.getElementById('device-model').value,
            issue: document.getElementById('issue-description').value,
            services: selectedServices.join(', '),
            priority: document.getElementById('priority').value,
            estimated_cost: totalCost,
            estimated_time: document.getElementById('estimated-time').value
        };

        try {
            const response = await fetch(`${this.apiBase}/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(orderData)
            });

            if (response.ok) {
                alert('Order created successfully!');
                e.target.reset();
                this.updateOrderSummary();
                this.switchTab('dashboard');
            } else {
                alert('Error creating order');
            }
        } catch (error) {
            console.error('Error creating order:', error);
            alert('Error creating order');
        }
    }

    showCustomerModal() {
        document.getElementById('customer-modal').style.display = 'block';
    }

    hideCustomerModal() {
        document.getElementById('customer-modal').style.display = 'none';
        document.getElementById('customer-form').reset();
    }

    async handleNewCustomer(e) {
        e.preventDefault();

        const customerData = {
            name: document.getElementById('customer-name').value,
            email: document.getElementById('customer-email').value,
            phone: document.getElementById('customer-phone').value,
            address: document.getElementById('customer-address').value
        };

        try {
            const response = await fetch(`${this.apiBase}/customers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(customerData)
            });

            if (response.ok) {
                alert('Customer added successfully!');
                this.hideCustomerModal();
                await this.loadCustomers();
            } else {
                alert('Error adding customer');
            }
        } catch (error) {
            console.error('Error adding customer:', error);
            alert('Error adding customer');
        }
    }

    formatStatus(status) {
        return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    // Placeholder methods for future implementation
    editOrder(orderId) {
        alert(`Edit order #${orderId} - Feature coming soon!`);
    }

    editCustomer(customerId) {
        alert(`Edit customer #${customerId} - Feature coming soon!`);
    }
}

// Initialize the application
const app = new PCRepairHub();