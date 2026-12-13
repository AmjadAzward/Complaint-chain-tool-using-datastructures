<div align="center">

![Complaint Chain Manager](assets/banner.svg)

[![Live on Vercel](https://img.shields.io/badge/Live_on-Vercel-161629?style=for-the-badge&logo=vercel)](https://complaint-chain-manager.vercel.app)
![React](https://img.shields.io/badge/React-18-087EA4?style=for-the-badge&logo=react&logoColor=white)
![Java](https://img.shields.io/badge/Java-17-EA580C?style=for-the-badge&logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-388E3C?style=for-the-badge&logo=springboot&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-5947B4?style=for-the-badge&logo=mysql&logoColor=white)

**Follow a civic complaint from a citizen’s first report to an officer’s resolution.**

[Live demo](https://complaint-chain-manager.vercel.app) | [Video](#video-demonstration) | [Architecture](#architecture) | [Data structures](#data-structures) | [Quick start](#quick-start) | [Deployment](#vercel-deployment)

</div>

## Try the live demo

Report a leaking water pipe and follow it through the Utilities department. Use the same browser tab throughout. The demo stores records in that tab and clears them when you close it. Use fictional details only.

| Role | Email | Password | What to try |
| --- | --- | --- | --- |
| Citizen | `citizen@example.com` | `demo123` | Submit a Utilities complaint and look under **In Progress**. |
| Officer | `officer@example.com` | `demo123` | Sign in after the citizen logs out, find the assigned report and resolve it. |
| Administrator | `admin@gmail.com` | `admin123` | Add an officer or assign a pending complaint by department. |

## Video demonstration

Click the original preview to open the recorded walkthrough.

<a href="https://github.com/AmjadAzward/Complaint-chain-tool-using-datastructures/blob/main/Demonstration/PDS%20-%20Demonstration.mp4" target="_blank">
  <img width="1919" height="854"
       alt="PDS Demonstration"
       src="https://github.com/user-attachments/assets/d78e6591-db8a-4fed-997a-d057acc7c650"
       style="cursor:pointer;" />
</a>

## Architecture

```mermaid
flowchart LR
    A[React interface] --> B{Build mode}
    B -->|Vercel| C[Browser demo]
    C --> D[(Session storage)]
    B -->|Local API| E[Spring Boot]
    E --> F[Java services]
    F --> G[(MySQL)]
    style A fill:#4338ca,color:#fff
    style B fill:#92400e,color:#fff
    style C fill:#0f766e,color:#fff
    style D fill:#155e75,color:#fff
    style E fill:#166534,color:#fff
    style F fill:#7e22ce,color:#fff
    style G fill:#1e40af,color:#fff
```

The hosted demo simulates API calls in the browser. Run the Java backend locally to explore the data structures and database operations.

## Data structures

| Java class | Purpose | Operations |
| --- | --- | --- |
| ComplaintHeap | Select complaints by priority | Add, peek, poll and remove by ID |
| ComplaintQueue | Keep complaints in arrival order | Enqueue, dequeue and create sorted views |
| AuthorityGraph | Find available officers by department | Track workloads as tasks are assigned and completed |

[Browse the Java implementations](Updated-Backend/src/main/java/com/example/ComplaintChain/structures)

## Project structure

| Path | Contents |
| --- | --- |
| `updated-Frontend/src/pages/` | Registration, login and three role dashboards |
| `updated-Frontend/src/demo.js` | Sample accounts and browser storage |
| `Updated-Backend/src/main/` | REST controllers, services, repositories and configuration |
| `Demonstration/` | Original video walkthrough |
| `build.mjs` | React build and API mode selection |

## Quick start

With Node.js 22 and npm installed, run these commands from the repository root.

```sh
npm ci
node test-demo.mjs
npm run build
npx serve -s dist -l 3000
```

Open [localhost on port 3000](http://localhost:3000).

### Local Spring Boot API

Install JDK 17 and MySQL. Create an empty database and set `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME` and `SPRING_DATASOURCE_PASSWORD` in your shell. For a fresh local schema, set `SPRING_JPA_HIBERNATE_DDL_AUTO=update`.

```sh
cd Updated-Backend
sh mvnw spring-boot:run
```

In another terminal at the repository root, build the client for the API at `http://localhost:8081/Complaint-chain/api`.

```sh
node build.mjs --local
npx serve -s dist -l 3000
```

Use test data only. The project includes a client-side administrator login and is intended for learning.

## Vercel deployment

Import the repository root into Vercel. The included `vercel.json` runs `npm ci` and `npm run build`, publishes `dist/` and routes dashboard links back to React. The hosted build requires no database credentials.
