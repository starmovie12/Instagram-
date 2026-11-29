# Stress scripts (k6)

Run against a **local or preview** deployment only — never production. They check that the API
perimeter (`lib/security/*`) answers load with fast 4xx/429 responses instead of falling over.

```bash
k6 run -e BASE_URL=http://localhost:3000 stress/api-perimeter.k6.js
k6 run -e BASE_URL=http://localhost:3000 stress/pages.k6.js
```
