# Runbook

## Deployment

### Local Development

```bash
# Start backend
npm start                    # http://localhost:3001

# Start frontend (separate terminal)
cd frontend && npm run dev   # http://localhost:5173
```

### Production Build

```bash
# Build frontend
cd frontend && npm run build

# Serve: static files from frontend/dist/ + backend on port 3001
# Use a reverse proxy (nginx) or serve dist/ as static files from Express
```

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | Backend server port |

No other env vars required (in-memory storage, no external services).

## Monitoring

### Health Check

```bash
# Backend alive
curl http://localhost:3001/api/folders
# Expected: { "success": true, "data": [...] }

# Frontend alive
curl http://localhost:5173
# Expected: HTML page
```

### Verify Data Flow

```bash
# Create test folder
curl -X POST http://localhost:3001/api/folders \
  -H "Content-Type: application/json" \
  -d '{"name":"test"}'

# Create test note
curl -X POST http://localhost:3001/api/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","content":"Hello","tags":["test"]}'

# Search
curl "http://localhost:3001/api/notes?q=Hello"
```

## Common Issues and Fixes

### Port Already in Use

**Symptom**: `EADDRINUSE: address already in use :::3001`

**Fix (Windows)**:
```bash
netstat -ano | findstr :3001
taskkill /PID <pid> /F
```

**Fix (Mac/Linux)**:
```bash
lsof -i :3001
kill -9 <pid>
```

### Frontend Shows Blank Page

**Possible causes**:
1. **Backend not running**: Start backend first (`npm start`)
2. **CORS issue**: Verify `cors()` middleware is in app.js
3. **Wrong API URL**: Check `frontend/src/api.js` — BASE should be `http://localhost:3001/api`
4. **JavaScript error**: Open browser DevTools console (F12) for errors

### Vite Proxy Not Working

The frontend uses direct CORS calls, not Vite proxy. If you see HTML returned for API calls, check that `api.js` BASE is set to `http://localhost:3001/api` (not `/api`).

### E2E Tests Fail

1. Ensure both backend (3001) and frontend (5173) are running
2. Install Playwright browsers: `npx playwright install chromium`
3. Tests reset data in `beforeEach` — stale data shouldn't cause failures
4. Check `playwright-report/` for screenshots and traces

### Data Lost on Restart

**Expected behavior**: The app uses in-memory storage. All data is lost when the backend restarts. This is by design for a learning project.

### taskkill Fails in Git Bash

Git Bash interprets `/PID` as a path. Use:
```bash
cmd //c "taskkill /PID <pid> /F"
```

## Rollback Procedures

### Revert Code Change

```bash
# Undo last commit (keep changes staged)
git reset --soft HEAD~1

# Undo last commit (discard changes)
git reset --hard HEAD~1

# Revert a specific commit
git revert <commit-sha>
```

### Restore Working State

If the app is in a broken state:

```bash
# Check what changed
git status
git diff

# Stash changes and test clean state
git stash
npm start              # Does backend start?
npm test               # Do tests pass?

# If clean state works, inspect stashed changes
git stash pop
```

## Architecture Notes

- **No database**: In-memory Maps in repositories. Data resets on restart.
- **No auth**: All endpoints are public. Add middleware for production.
- **No rate limiting**: Add for production use.
- **Single process**: No clustering or load balancing.
