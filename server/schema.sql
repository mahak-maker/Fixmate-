-- ============================================================================
-- FixMate - Professional Home Services Platform Database Schema
-- MySQL 8.0+ Compatible Normalized Relational Database
-- ============================================================================

CREATE DATABASE IF NOT EXISTS fixmate_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fixmate_db;

-- 1. Users Table (Core Identity)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(191) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('CUSTOMER', 'SERVICE_PROVIDER', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER',
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    avatar_url TEXT,
    is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_role (role),
    INDEX idx_users_email (email)
) ENGINE=InnoDB;

-- 2. Customer Profiles
CREATE TABLE IF NOT EXISTS customer_profiles (
    user_id VARCHAR(36) PRIMARY KEY,
    default_address TEXT,
    city VARCHAR(100) NOT NULL DEFAULT 'Mumbai',
    total_bookings INT UNSIGNED DEFAULT 0,
    total_spent DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_customer_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3. Service Categories (16 Home Service Domains)
CREATE TABLE IF NOT EXISTS service_categories (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    slug VARCHAR(120) NOT NULL UNIQUE,
    description TEXT,
    icon_name VARCHAR(60) NOT NULL DEFAULT 'Wrench',
    image_url TEXT,
    popular BOOLEAN DEFAULT FALSE,
    default_warranty_days INT UNSIGNED DEFAULT 15,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Provider Profiles
CREATE TABLE IF NOT EXISTS provider_profiles (
    user_id VARCHAR(36) PRIMARY KEY,
    category_id VARCHAR(36) NOT NULL,
    profession VARCHAR(150) NOT NULL,
    experience_years INT UNSIGNED NOT NULL DEFAULT 1,
    rating DECIMAL(3,2) NOT NULL DEFAULT 5.00,
    review_count INT UNSIGNED NOT NULL DEFAULT 0,
    completed_jobs INT UNSIGNED NOT NULL DEFAULT 0,
    hourly_rate DECIMAL(10,2) NOT NULL DEFAULT 350.00,
    base_visiting_fee DECIMAL(10,2) NOT NULL DEFAULT 249.00,
    service_area VARCHAR(150) NOT NULL DEFAULT 'Downtown & Suburbs',
    bio TEXT,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    verification_status ENUM('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED') DEFAULT 'APPROVED',
    warranty_terms VARCHAR(255) DEFAULT 'Standard 30-day FixMate workmanship warranty on all repairs',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_provider_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_provider_category FOREIGN KEY (category_id) REFERENCES service_categories(id)
) ENGINE=InnoDB;

-- 5. Provider Documents (Verification & Compliance)
CREATE TABLE IF NOT EXISTS provider_documents (
    id VARCHAR(36) PRIMARY KEY,
    provider_id VARCHAR(36) NOT NULL,
    document_type ENUM('GOVERNMENT_ID', 'TRADE_LICENSE', 'CERTIFICATE', 'INSURANCE') NOT NULL,
    document_name VARCHAR(200) NOT NULL,
    document_url TEXT NOT NULL,
    verification_status ENUM('PENDING', 'VERIFIED', 'REJECTED') DEFAULT 'VERIFIED',
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_doc_provider FOREIGN KEY (provider_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. Services Table (Catalogue Offerings)
CREATE TABLE IF NOT EXISTS services (
    id VARCHAR(36) PRIMARY KEY,
    category_id VARCHAR(36) NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    base_price DECIMAL(10,2) NOT NULL,
    estimated_hours DECIMAL(4,2) NOT NULL DEFAULT 1.5,
    warranty_days INT UNSIGNED NOT NULL DEFAULT 15,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_service_category FOREIGN KEY (category_id) REFERENCES service_categories(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. Bookings Table (Core Aggregate)
CREATE TABLE IF NOT EXISTS bookings (
    id VARCHAR(36) PRIMARY KEY,
    booking_number VARCHAR(30) NOT NULL UNIQUE,
    customer_id VARCHAR(36) NOT NULL,
    provider_id VARCHAR(36) NOT NULL,
    category_id VARCHAR(36) NOT NULL,
    service_id VARCHAR(36),
    service_title VARCHAR(200) NOT NULL,
    problem_description TEXT NOT NULL,
    service_address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    scheduled_date DATE NOT NULL,
    scheduled_time_slot VARCHAR(50) NOT NULL,
    base_charge DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    labour_charge DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    materials_charge DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    emergency_charge DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    platform_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    tax_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    total_estimated_cost DECIMAL(10,2) NOT NULL,
    final_cost DECIMAL(10,2) NOT NULL,
    status ENUM('REQUESTED', 'ACCEPTED', 'ON_THE_WAY', 'ARRIVED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'REQUESTED',
    is_emergency BOOLEAN DEFAULT FALSE,
    cancellation_reason TEXT,
    cancelled_by ENUM('CUSTOMER', 'PROVIDER', 'ADMIN'),
    cancellation_fee DECIMAL(10,2) DEFAULT 0.00,
    cancelled_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    payment_status ENUM('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED') DEFAULT 'PENDING',
    payment_method ENUM('UPI', 'PAYTM', 'CREDIT_CARD', 'DEBIT_CARD', 'CASH_AFTER_SERVICE'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_booking_customer FOREIGN KEY (customer_id) REFERENCES users(id),
    CONSTRAINT fk_booking_provider FOREIGN KEY (provider_id) REFERENCES users(id),
    CONSTRAINT fk_booking_category FOREIGN KEY (category_id) REFERENCES service_categories(id),
    INDEX idx_booking_status (status),
    INDEX idx_booking_date (scheduled_date)
) ENGINE=InnoDB;

-- 8. Booking Problem Images
CREATE TABLE IF NOT EXISTS booking_images (
    id VARCHAR(36) PRIMARY KEY,
    booking_id VARCHAR(36) NOT NULL,
    image_url TEXT NOT NULL,
    caption VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_image_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 9. Booking Status History (Audit Trail)
CREATE TABLE IF NOT EXISTS booking_status_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id VARCHAR(36) NOT NULL,
    status VARCHAR(50) NOT NULL,
    note TEXT,
    updated_by VARCHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_hist_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 10. Quotations Table (Extra Parts / Work Approval)
CREATE TABLE IF NOT EXISTS quotations (
    id VARCHAR(36) PRIMARY KEY,
    booking_id VARCHAR(36) NOT NULL,
    provider_id VARCHAR(36) NOT NULL,
    extra_labour_charge DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    material_charge DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    description TEXT NOT NULL,
    status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_quotation_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 11. Payments Table
CREATE TABLE IF NOT EXISTS payments (
    id VARCHAR(36) PRIMARY KEY,
    transaction_id VARCHAR(100) NOT NULL UNIQUE,
    booking_id VARCHAR(36) NOT NULL,
    customer_id VARCHAR(36) NOT NULL,
    provider_id VARCHAR(36) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_method ENUM('UPI', 'PAYTM', 'CREDIT_CARD', 'DEBIT_CARD', 'CASH_AFTER_SERVICE') NOT NULL,
    status ENUM('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED') NOT NULL,
    platform_commission DECIMAL(10,2) NOT NULL,
    provider_earnings DECIMAL(10,2) NOT NULL,
    invoice_number VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payment_booking FOREIGN KEY (booking_id) REFERENCES bookings(id)
) ENGINE=InnoDB;

-- 12. Warranty Records Table
CREATE TABLE IF NOT EXISTS warranty_records (
    id VARCHAR(36) PRIMARY KEY,
    booking_id VARCHAR(36) NOT NULL UNIQUE,
    customer_id VARCHAR(36) NOT NULL,
    provider_id VARCHAR(36) NOT NULL,
    start_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    warranty_days INT UNSIGNED NOT NULL,
    status ENUM('ACTIVE', 'EXPIRED', 'CLAIMED') DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_warranty_booking FOREIGN KEY (booking_id) REFERENCES bookings(id)
) ENGINE=InnoDB;

-- 13. Warranty Claims Table
CREATE TABLE IF NOT EXISTS warranty_claims (
    id VARCHAR(36) PRIMARY KEY,
    warranty_record_id VARCHAR(36) NOT NULL,
    booking_id VARCHAR(36) NOT NULL,
    customer_id VARCHAR(36) NOT NULL,
    issue_description TEXT NOT NULL,
    claim_status ENUM('SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED') DEFAULT 'SUBMITTED',
    revisit_scheduled_date DATE,
    admin_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_claim_record FOREIGN KEY (warranty_record_id) REFERENCES warranty_records(id)
) ENGINE=InnoDB;

-- 14. Complaints Table
CREATE TABLE IF NOT EXISTS complaints (
    id VARCHAR(36) PRIMARY KEY,
    complaint_number VARCHAR(30) NOT NULL UNIQUE,
    booking_id VARCHAR(36) NOT NULL,
    customer_id VARCHAR(36) NOT NULL,
    provider_id VARCHAR(36) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    photos JSON,
    status ENUM('SUBMITTED', 'UNDER_REVIEW', 'MORE_INFO_NEEDED', 'RESOLVED', 'REJECTED') DEFAULT 'SUBMITTED',
    resolution_notes TEXT,
    offered_revisit BOOLEAN DEFAULT FALSE,
    approved_refund BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_complaint_booking FOREIGN KEY (booking_id) REFERENCES bookings(id)
) ENGINE=InnoDB;

-- 15. Refunds Table
CREATE TABLE IF NOT EXISTS refunds (
    id VARCHAR(36) PRIMARY KEY,
    refund_number VARCHAR(30) NOT NULL UNIQUE,
    booking_id VARCHAR(36) NOT NULL,
    customer_id VARCHAR(36) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    reason TEXT NOT NULL,
    status ENUM('REQUESTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'PROCESSING', 'COMPLETED') DEFAULT 'REQUESTED',
    evidence JSON,
    transaction_ref VARCHAR(100),
    admin_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_refund_booking FOREIGN KEY (booking_id) REFERENCES bookings(id)
) ENGINE=InnoDB;

-- 16. Reviews and Ratings Table
CREATE TABLE IF NOT EXISTS reviews (
    id VARCHAR(36) PRIMARY KEY,
    booking_id VARCHAR(36) NOT NULL UNIQUE,
    customer_id VARCHAR(36) NOT NULL,
    provider_id VARCHAR(36) NOT NULL,
    rating TINYINT UNSIGNED NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    photos JSON,
    is_moderated BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_review_booking FOREIGN KEY (booking_id) REFERENCES bookings(id)
) ENGINE=InnoDB;

-- 17. Wishlist Table (Persisted Favorites)
CREATE TABLE IF NOT EXISTS wishlists (
    customer_id VARCHAR(36) NOT NULL,
    provider_id VARCHAR(36) NOT NULL,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (customer_id, provider_id),
    CONSTRAINT fk_wishlist_customer FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_wishlist_provider FOREIGN KEY (provider_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 18. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('BOOKING', 'PAYMENT', 'COMPLAINT', 'REFUND', 'WARRANTY', 'SYSTEM') NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    link_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_unread (user_id, is_read)
) ENGINE=InnoDB;
