
CREATE TABLE tabs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  table_number TEXT NOT NULL,
  customer_name TEXT,
  is_open BOOLEAN DEFAULT 1,
  total REAL DEFAULT 0,
  opened_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  closed_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tabs_is_open ON tabs(is_open);
CREATE INDEX idx_tabs_table_number ON tabs(table_number);
