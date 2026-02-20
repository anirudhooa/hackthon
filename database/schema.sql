-- Smart City Complaint Management System (SCCMS)
-- PostgreSQL Database Schema
-- Version: 1.0

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- CORE TABLES
-- =============================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    aadhaar_hash VARCHAR(64) UNIQUE NOT NULL,  -- SHA-256 hash, never store raw
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    email VARCHAR(255),
    role VARCHAR(20) NOT NULL DEFAULT 'citizen' CHECK (role IN ('citizen', 'department', 'admin')),
    password_hash VARCHAR(255),  -- For admin/department login
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(15) NOT NULL,
    contact_email VARCHAR(255),
    head_user_id UUID REFERENCES users(id),
    category_mapping JSONB DEFAULT '{}',  -- Maps complaint categories to this dept
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- COMPLAINTS
-- =============================================

CREATE TABLE complaints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    department_id UUID NOT NULL REFERENCES departments(id),
    category VARCHAR(50) NOT NULL,  -- pothole, drainage, water, electricity, building, other
    title VARCHAR(255) NOT NULL,
    description TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    address TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'acknowledged', 'in_progress', 'resolved', 'rejected')),
    attachment_urls TEXT[],
    response_48h_due TIMESTAMP WITH TIME ZONE,  -- Set on creation: created_at + 48 hours
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE complaint_escalations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id UUID NOT NULL REFERENCES complaints(id),
    escalated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    escalated_to UUID REFERENCES users(id),  -- Department head
    reason TEXT DEFAULT '48 hour response time exceeded',
    resolved BOOLEAN DEFAULT FALSE
);

CREATE INDEX idx_complaints_user ON complaints(user_id);
CREATE INDEX idx_complaints_status ON complaints(status);
CREATE INDEX idx_complaints_department ON complaints(department_id);
CREATE INDEX idx_complaints_48h ON complaints(response_48h_due) WHERE status NOT IN ('resolved', 'rejected');

-- =============================================
-- EMERGENCY SOS
-- =============================================

CREATE TABLE sos_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    reason VARCHAR(50) NOT NULL,  -- health, safety, accident, fire, other
    additional_details TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    address TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'attended', 'closed')),
    department_notified UUID REFERENCES departments(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    closed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_sos_user ON sos_logs(user_id);
CREATE INDEX idx_sos_status ON sos_logs(status);
CREATE INDEX idx_sos_created ON sos_logs(created_at DESC);

-- =============================================
-- PROJECTS & POLICY FEEDBACK
-- =============================================

CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    admin_id UUID NOT NULL REFERENCES users(id),
    posted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('draft', 'active', 'closed'))
);

CREATE TABLE project_votes (
    project_id UUID NOT NULL REFERENCES projects(id),
    user_id UUID NOT NULL REFERENCES users(id),
    vote SMALLINT NOT NULL CHECK (vote IN (1, -1)),  -- 1 = like, -1 = dislike
    voted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (project_id, user_id)
);

CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_project_votes_project ON project_votes(project_id);

-- =============================================
-- COMMUNITY EVENTS
-- =============================================

CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    user_id UUID NOT NULL REFERENCES users(id),
    event_date DATE NOT NULL,
    event_time TIME,
    location_name VARCHAR(255),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status VARCHAR(20) DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'rejected'))
);

CREATE INDEX idx_events_date ON events(event_date);
CREATE INDEX idx_events_user ON events(user_id);

-- =============================================
-- NOTIFICATIONS & AUDIT
-- =============================================

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    type VARCHAR(50) NOT NULL,  -- complaint_update, sos_status, escalation
    title VARCHAR(255) NOT NULL,
    message TEXT,
    entity_type VARCHAR(50),
    entity_id UUID,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    old_value JSONB,
    new_value JSONB,
    ip_address INET,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);

-- =============================================
-- TRIGGERS
-- =============================================

-- Auto-set response_48h_due on complaint creation
CREATE OR REPLACE FUNCTION set_complaint_48h_due()
RETURNS TRIGGER AS $$
BEGIN
    NEW.response_48h_due := NEW.created_at + INTERVAL '48 hours';
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_complaint_48h
    BEFORE INSERT ON complaints
    FOR EACH ROW
    EXECUTE PROCEDURE set_complaint_48h_due();

CREATE TRIGGER tr_complaint_48h
    BEFORE INSERT ON complaints
    FOR EACH ROW
    EXECUTE PROCEDURE set_complaint_48h_due();
