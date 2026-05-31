-- =======================================================
-- JourneyPlus Database Schema Migration (MySQL)
-- Phase 1 - 16 Tables
-- =======================================================

-- 1. User Table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL, -- EMPLOYEE, TRAVEL_DESK_COORDINATOR, APPROVING_MANAGER, FINANCE_EXECUTIVE, COMPLIANCE_OFFICER, TRAVEL_ADMIN
    department VARCHAR(100) NOT NULL,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. AuditLog Table
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    username VARCHAR(100) NOT NULL,
    action VARCHAR(255) NOT NULL,
    module VARCHAR(100) NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    details TEXT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 3. TravelPolicy Table
CREATE TABLE IF NOT EXISTS travel_policies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    policy_name VARCHAR(150) NOT NULL,
    description TEXT,
    employee_role VARCHAR(50) NOT NULL UNIQUE, -- Limits mapped by role
    max_amount_per_trip VARCHAR(255) NOT NULL, -- Encrypted AES-256 amount (BigDecimal) stored as string
    requires_visa_verification BOOLEAN DEFAULT FALSE,
    created_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. CityTier Table
CREATE TABLE IF NOT EXISTS city_tiers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    city_name VARCHAR(100) NOT NULL UNIQUE,
    tier VARCHAR(20) NOT NULL, -- TIER_1, TIER_2, TIER_3
    daily_allowance_limit VARCHAR(255) NOT NULL -- Encrypted AES-256 amount
) ENGINE=InnoDB;

-- 5. TripRequest Table
CREATE TABLE IF NOT EXISTS trip_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_id BIGINT NOT NULL,
    purpose VARCHAR(255) NOT NULL,
    destination VARCHAR(150) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(50) NOT NULL, -- DRAFT, SUBMITTED, APPROVED, REJECTED, COMPLETED, CANCELLED
    comments TEXT NULL,
    approving_manager_id BIGINT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES users(id),
    FOREIGN KEY (approving_manager_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- 6. ItineraryLeg Table
CREATE TABLE IF NOT EXISTS itinerary_legs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_request_id BIGINT NOT NULL,
    departure_city VARCHAR(100) NOT NULL,
    arrival_city VARCHAR(100) NOT NULL,
    travel_mode VARCHAR(50) NOT NULL, -- FLIGHT, TRAIN, CAB, BUS
    travel_date DATE NOT NULL,
    carrier_details VARCHAR(150) NULL,
    booking_reference VARCHAR(100) NULL,
    estimated_cost VARCHAR(255) NOT NULL, -- Encrypted BigDecimal
    original_currency VARCHAR(10) NOT NULL,
    usd_equivalent VARCHAR(255) NOT NULL, -- Encrypted BigDecimal
    booking_status VARCHAR(50) NOT NULL, -- PENDING, BOOKED, CANCELLED
    FOREIGN KEY (trip_request_id) REFERENCES trip_requests(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. VisaRequirement Table
CREATE TABLE IF NOT EXISTS visa_requirements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_request_id BIGINT NOT NULL,
    destination_country VARCHAR(100) NOT NULL,
    requires_visa BOOLEAN DEFAULT FALSE,
    status VARCHAR(50) NOT NULL, -- PENDING, APPLIED, APPROVED, EXEMPTED
    notes TEXT NULL,
    FOREIGN KEY (trip_request_id) REFERENCES trip_requests(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. AdvanceRequest Table
CREATE TABLE IF NOT EXISTS advance_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_request_id BIGINT NOT NULL,
    employee_id BIGINT NOT NULL,
    amount VARCHAR(255) NOT NULL, -- Encrypted BigDecimal
    original_currency VARCHAR(10) NOT NULL,
    usd_equivalent VARCHAR(255) NOT NULL, -- Encrypted BigDecimal
    status VARCHAR(50) NOT NULL, -- REQUESTED, APPROVED, DISBURSED, SETTLED, FORFEITED
    approver_id BIGINT NULL,
    request_date DATE NOT NULL,
    disbursement_date DATE NULL,
    FOREIGN KEY (trip_request_id) REFERENCES trip_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (employee_id) REFERENCES users(id),
    FOREIGN KEY (approver_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- 9. AdvanceSettlement Table
CREATE TABLE IF NOT EXISTS advance_settlements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    advance_request_id BIGINT NOT NULL UNIQUE,
    actual_spent VARCHAR(255) NOT NULL, -- Encrypted BigDecimal
    returned_amount VARCHAR(255) NOT NULL, -- Encrypted BigDecimal
    settlement_date DATE NOT NULL,
    status VARCHAR(50) NOT NULL, -- PENDING, SETTLED, AUDITED
    remarks TEXT NULL,
    FOREIGN KEY (advance_request_id) REFERENCES advance_requests(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 10. ExpenseClaim Table
CREATE TABLE IF NOT EXISTS expense_claims (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_request_id BIGINT NOT NULL,
    employee_id BIGINT NOT NULL,
    claim_title VARCHAR(200) NOT NULL,
    submitted_date DATE NULL,
    total_amount VARCHAR(255) NOT NULL, -- Encrypted BigDecimal
    original_currency VARCHAR(10) NOT NULL,
    usd_equivalent VARCHAR(255) NOT NULL, -- Encrypted BigDecimal
    status VARCHAR(50) NOT NULL, -- DRAFT, SUBMITTED, APPROVED, REJECTED, PAID, PARTIALLY_PAID
    manager_comments TEXT NULL,
    finance_comments TEXT NULL,
    FOREIGN KEY (trip_request_id) REFERENCES trip_requests(id),
    FOREIGN KEY (employee_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- 11. ExpenseLine Table
CREATE TABLE IF NOT EXISTS expense_lines (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    expense_claim_id BIGINT NOT NULL,
    expense_date DATE NOT NULL,
    category VARCHAR(50) NOT NULL, -- ACCOMMODATION, TRANSPORT, MEALS, MISC
    amount VARCHAR(255) NOT NULL, -- Encrypted BigDecimal
    original_currency VARCHAR(10) NOT NULL,
    usd_equivalent VARCHAR(255) NOT NULL, -- Encrypted BigDecimal
    receipt_path VARCHAR(255) NULL,
    policy_compliance_status VARCHAR(50) NOT NULL, -- COMPLIANT, NON_COMPLIANT
    compliance_remarks TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (expense_claim_id) REFERENCES expense_claims(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 12. Reimbursement Table
CREATE TABLE IF NOT EXISTS reimbursements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    expense_claim_id BIGINT NOT NULL UNIQUE,
    recipient_id BIGINT NOT NULL,
    amount VARCHAR(255) NOT NULL, -- Encrypted BigDecimal
    original_currency VARCHAR(10) NOT NULL,
    usd_equivalent VARCHAR(255) NOT NULL, -- Encrypted BigDecimal
    payment_method VARCHAR(50) NOT NULL, -- BANK_TRANSFER, CORPORATE_CARD
    transaction_reference VARCHAR(100) NOT NULL,
    payment_date DATE NOT NULL,
    FOREIGN KEY (expense_claim_id) REFERENCES expense_claims(id) ON DELETE CASCADE,
    FOREIGN KEY (recipient_id) REFERENCES users(id)
) ENGINE=InnoDB;

-- 13. ComplianceAudit Table
CREATE TABLE IF NOT EXISTS compliance_audits (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    expense_line_id BIGINT NOT NULL,
    auditor_id BIGINT NULL,
    audit_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    compliance_status VARCHAR(50) NOT NULL, -- PASSED, FLAG_BREACH
    violations_found TEXT NULL,
    audit_notes TEXT NULL,
    FOREIGN KEY (expense_line_id) REFERENCES expense_lines(id) ON DELETE CASCADE,
    FOREIGN KEY (auditor_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 14. PolicyException Table
CREATE TABLE IF NOT EXISTS policy_exceptions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    compliance_audit_id BIGINT NOT NULL,
    policy_id BIGINT NULL,
    expense_line_id BIGINT NOT NULL,
    violation_type VARCHAR(100) NOT NULL,
    amount_exceeded VARCHAR(255) NOT NULL, -- Encrypted BigDecimal
    justification TEXT NULL,
    approval_status VARCHAR(50) NOT NULL, -- PENDING, APPROVED, REJECTED
    FOREIGN KEY (compliance_audit_id) REFERENCES compliance_audits(id) ON DELETE CASCADE,
    FOREIGN KEY (policy_id) REFERENCES travel_policies(id) ON DELETE SET NULL,
    FOREIGN KEY (expense_line_id) REFERENCES expense_lines(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 15. TravelReport Table
CREATE TABLE IF NOT EXISTS travel_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    report_type VARCHAR(50) NOT NULL, -- SPENDING_BY_DEPT, POLICY_VIOLATIONS, ADVANCE_AGING
    parameters TEXT NULL,
    generated_by VARCHAR(100) NOT NULL,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    file_path VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

-- 16. Notification Table
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    notification_type VARCHAR(50) NOT NULL, -- IN_APP, EMAIL_SIMULATED
    status VARCHAR(50) NOT NULL, -- PENDING, SENT, FAILED
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
