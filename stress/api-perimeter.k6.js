// k6: burst the extract API with invalid bodies and a browser-like origin. Expect fast 400/429s,
// never 5xx. Invalid links keep Instagram out of the test entirely.
import http from "k6/http";
import { check, sleep } from "k6";

const BASE = __ENV.BASE_URL || "http://localhost:3000";
export const options = {
  scenarios: { burst: { executor: "ramping-vus", startVUs: 1, stages: [{ duration: "20s", target: 25 }, { duration: "40s", target: 25 }, { duration: "10s", target: 0 }] } },
  thresholds: { "http_req_failed{expected_response:true}": ["rate<0.01"], http_req_duration: ["p(95)<1500"], "checks": ["rate>0.99"] },
};

export default function iteration() {
  const res = http.post(`${BASE}/api/extract`, JSON.stringify({ url: "https://www.instagram.com/p/" }), {
    headers: { "Content-Type": "application/json", Origin: BASE, "Sec-Fetch-Site": "same-origin", "User-Agent": "Mozilla/5.0 k6" },
  });
  check(res, { "no server error": (r) => r.status < 500, "limited or rejected": (r) => [400, 403, 429].includes(r.status) });
  sleep(0.2);
}
