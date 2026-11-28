// k6: steady page + health traffic; static pages should stay fast under load.
import http from "k6/http";
import { check, sleep } from "k6";

const BASE = __ENV.BASE_URL || "http://localhost:3000";
const PAGES = ["/", "/tools", "/instagram-downloader", "/how-to-download", "/api/health"];
export const options = { vus: 20, duration: "60s", thresholds: { http_req_failed: ["rate<0.01"], http_req_duration: ["p(95)<800"] } };

export default function iteration() {
  for (const p of PAGES) check(http.get(`${BASE}${p}`), { [`${p} 200`]: (r) => r.status === 200 });
  sleep(1);
}
