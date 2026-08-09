# I Got Dream

Dream is a local-first human–AI creation orchestration and project intelligence system.

## Alpha 0.1.0-alpha.2

This milestone adds persistent project memory without handing Dream broad write authority.

```bash
npm install
npm run check
npm link

dream inspect
dream init --dry-run
dream init
dream status
dream recall
dream audit
```

### Safety boundary

`dream inspect` remains read-only. `dream init` may create only a new `.dream/` workspace. It refuses to overwrite an existing `.dream/` directory. Other project code remains outside the Alpha write boundary.
