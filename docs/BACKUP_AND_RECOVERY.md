# Scout Protective Network (SPN) — Backup, Restoration & Disaster Recovery Procedures

## 1. Automated PostgreSQL Backup Strategy
In production, persistent application data must be backed up on an automated schedule:

### Full Logical Backups (`pg_dump`)
Run a daily logical snapshot of the `spn_db` database:
```bash
pg_dump -h 127.0.0.1 -p 5432 -U rahad -d spn_db -F c -b -v -f "/backups/spn_db_$(date +%Y%m%d_%H%M%S).dump"
```
- Retention: Daily dumps retained for 30 days; weekly dumps retained for 12 months.
- Encryption: GPG symmetric encryption applied prior to off-site cloud replication (e.g., AWS S3 with Glacier tier).

### Continuous Archiving (WAL Archiving)
Enable Write-Ahead Logging (WAL) archiving in `postgresql.conf` for Point-In-Time Recovery (PITR):
```conf
wal_level = replica
archive_mode = on
archive_command = 'test ! -f /backups/wal/%f && cp %p /backups/wal/%f'
```

---

## 2. Restoration Procedures

### Restoring from Full Logical Dump
To restore a snapshot into a new or recovered database:
```bash
# 1. Terminate active application connections
dropdb -h 127.0.0.1 -p 5432 -U rahad spn_db --if-exists

# 2. Re-create empty database
createdb -h 127.0.0.1 -p 5432 -U rahad spn_db

# 3. Restore data with pg_restore
pg_restore -h 127.0.0.1 -p 5432 -U rahad -d spn_db -v "/backups/spn_db_YYYYMMDD_HHMMSS.dump"

# 4. Verify table integrity & row counts
psql -h 127.0.0.1 -p 5432 -U rahad -d spn_db -c "SELECT count(*) FROM users; SELECT count(*) FROM safeguarding_cases;"
```

---

## 3. Safeguarding Data Protection During Recovery
- Backup dumps contain sensitive child protection allegations in `safeguarding_cases`.
- **Encryption at rest**: All backup volumes must be encrypted using AES-256.
- **Strict access control**: Only Designated Safeguarding Leads and Systems Administrators holding clearance may access or restore backup files containing safeguarding tables.
