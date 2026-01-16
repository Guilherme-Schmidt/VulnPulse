CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE newsletter_subscriptions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NULL REFERENCES users(id),
    email VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL,
    frequency VARCHAR(20) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    last_sent_at TIMESTAMP WITH TIME ZONE NULL
);

CREATE TABLE watch_items (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id),
    type VARCHAR(30) NOT NULL,
    vendor VARCHAR(255),
    product VARCHAR(255),
    ecosystem VARCHAR(255),
    package_name VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE vulnerabilities (
    id BIGSERIAL PRIMARY KEY,
    canonical_id VARCHAR(255) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    summary TEXT NOT NULL,
    published_at TIMESTAMP WITH TIME ZONE,
    modified_at TIMESTAMP WITH TIME ZONE,
    severity VARCHAR(50),
    cvss_score DOUBLE PRECISION,
    is_kev BOOLEAN NOT NULL DEFAULT FALSE,
    references TEXT,
    source_flags TEXT
);

CREATE TABLE vuln_aliases (
    id BIGSERIAL PRIMARY KEY,
    canonical_id VARCHAR(255) NOT NULL REFERENCES vulnerabilities(canonical_id),
    alias_id VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE vuln_matches (
    id BIGSERIAL PRIMARY KEY,
    vulnerability_id BIGINT NOT NULL REFERENCES vulnerabilities(id),
    watch_item_id BIGINT NOT NULL REFERENCES watch_items(id),
    match_confidence INT,
    matched_fields TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE notifications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id),
    vulnerability_id BIGINT NOT NULL REFERENCES vulnerabilities(id),
    channel VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    sent_at TIMESTAMP WITH TIME ZONE,
    error TEXT
);

CREATE TABLE ingestion_state (
    job_name VARCHAR(100) PRIMARY KEY,
    last_synced_at TIMESTAMP WITH TIME ZONE
);
