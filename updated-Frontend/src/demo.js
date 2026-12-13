import axios from "axios";

const notice = document.createElement("div");
notice.textContent = "Browser demo only · Use fictional details and a test password · Data clears when this tab closes";
notice.style.cssText = "background:#124e53;color:white;text-align:center;padding:8px;font:14px system-ui";
document.body.prepend(notice);

const key = "complaint-demo";
const db = JSON.parse(sessionStorage.getItem(key)) || {
  citizens: [{ id: 1, firstName: "Alex", lastName: "Lee", email: "citizen@example.com", nic: "123456789V", phone: "0770000000" }],
  officers: [{ id: 2, name: "Taylor Lee", department: "Utilities", level: 1, email: "officer@example.com" }],
  complaints: [], next: 3
};

async function digest(password) {
  const bytes = new TextEncoder().encode(password);
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))).join("-");
}

function fail(message) {
  throw Object.assign(new Error(message), { response: { data: { message } } });
}

async function handle(config) {
  const url = new URL(config.url);
  const path = url.pathname.split("/api/")[1];
  const query = url.searchParams;
  const id = Number(path.split("/").pop());
  const {password, confirmPassword, ...body} = JSON.parse(config.data || "{}");
  const people = path.startsWith("authority") || path === "tasks/complaints-by-authority" ? db.officers : db.citizens;
  const person = people.find(p => p.email === (body.email || query.get("email")));
  const cases = db.complaints;
  if (path.endsWith("/login")) {
    if (!person || await digest(password) !== (person.hash || await digest("demo123"))) fail("Invalid login");
    return person;
  }
  if (path.startsWith("auth/check-")) {
    const field = path.slice(11);
    return { exists: people.some(p => p[field] === query.get(field)) };
  }
  if (path === "auth/citizen" || path === "authority/findByEmail") return person;
  if (path === "auth/all-citizens") return people;
  if (path === "authority" || path === "auth/register" || path.startsWith("authority/")) {
    if (config.method === "get") return people;
    if (config.method === "delete") {
      db.officers = people.filter(p => p.id !== id);
      return true;
    }
    const record = people.find(p => p.id === id) || {id: db.next++};
    if (password) record.hash = await digest(password);
    if (!people.includes(record)) people.push(record);
    return Object.assign(record, body, {id: record.id});
  }
  if (path === "complaints/submit") {
    const item = {...body, id: db.next++, submittedAt: new Date().toISOString(), status: "Pending"};
    cases.push(item);
    return item;
  }
  if (path === "tasks/complaints-by-authority")
    return cases.filter(c => c.officer === person?.id && c.status === "In Progress");
  if (path === "tasks" && config.method === "get") return cases.filter(c => c.officer);
  if (path === "tasks" || path.endsWith("/auto-assign")) {
    const item = body.complaintId ? cases.find(c => c.id === Number(body.complaintId)) : cases.at(-1);
    const officer = db.officers.find(p => body.authorityId ? p.id === Number(body.authorityId) : p.department === item.department);
    if (!officer) fail("No available officer");
    return Object.assign(item, {officer: officer.id, status: "In Progress"});
  }
  if (path.startsWith("complaints/cancel/") || path.startsWith("complaints/resolve/")) {
    const item = cases.find(c => c.id === id);
    return Object.assign(item, {originalId: id, reason: query.get("reason"),
      status: path.includes("/cancel/") ? "Cancelled" : "Resolved"});
  }
  if (path.startsWith("complaints/")) {
    const sort = query.get("sort");
    return cases.filter(c => c.status.toLowerCase().replace(" ", "") === path.split("/")[1])
      .sort((a,b) => sort === "date-desc" ? b.id-a.id : sort === "date-asc" ? a.id-b.id :
        a.urgency.localeCompare(b.urgency) * (sort === "low-high" ? -1 : 1));
  }
  fail("Unknown demo request");
}

axios.defaults.adapter = async config => {
  const data = await handle(config);
  sessionStorage.setItem(key, JSON.stringify(db));
  return {data, status: 200, config, headers: {}};
};
