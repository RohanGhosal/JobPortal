# JobPortal

A full-stack job management learning project built with a Spring Boot REST API, PostgreSQL, and a responsive React dashboard.

## Features

- Create, view, edit and delete job posts with persisted data.
- Search by job title, description and skills; sort and switch between grid and list views.
- Live dashboard metrics, animated cards, live form previews, skill tags and deletion confirmations.
- Frontend loading and error states, duplicate-ID prevention, and four mocked CRUD UI tests.

## Architecture

React 18 + Axios --> Spring Boot REST controller --> Service --> Spring Data JPA --> PostgreSQL

| Module | Technologies |
| --- | --- |
| Frontend | React, React Router, Axios, Material UI icons, CSS |
| Backend | Java 17+, Spring Boot, Spring Data JPA, Hibernate, Maven |
| Database | PostgreSQL |

## Run locally

Prerequisites: Java 21 recommended (Java 17 target), Node.js/npm, PostgreSQL. Create a local database or select an existing development database. No credentials are stored in source code.

### Backend (PowerShell)

    cd backend
    # Open a new terminal after setting Windows user environment variables.
    $env:DB_URL = [Environment]::GetEnvironmentVariable("DB_URL", "User")
    $env:DB_USERNAME = [Environment]::GetEnvironmentVariable("DB_USERNAME", "User")
    $env:DB_PASSWORD = [Environment]::GetEnvironmentVariable("DB_PASSWORD", "User")
    .\mvnw.cmd spring-boot:run

API: http://localhost:8080/jobPosts. Configure the three DB variables before running. Hibernate manages the local schema by default; for an existing legacy varchar(255) description column, execute a reviewed migration to TEXT before accepting longer descriptions. The seed endpoint is disabled by default; set APP_SEED_ENABLED=true only against a new empty local demo database. A nonempty database refuses seed requests with 409.

### Frontend

    cd frontend
    npm ci
    npm start

Development and test environment files contain only the local API URL. For a local production build:

    $env:REACT_APP_API_URL = "http://localhost:8080"
    npm run build
    npm test -- --watchAll=false --runInBand

Open http://localhost:3000. Do not put credentials in REACT_APP_* variables; they are exposed in browser bundles.

## REST endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /jobPosts | List jobs |
| GET | /jobPost/{postId} | Get one job |
| GET | /jobPosts/keyword/{keyword} | Search title/description |
| POST | /jobPost | Create a job |
| PUT | /jobPost | Update an existing job |
| DELETE | /jobPost/{postId} | Delete one job |

POST and PUT accept a JSON object with postId (integer), postProfile, postDesc, reqExperience (integer) and postTechStack (string array).

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for the Neon + Render + Vercel setup, environment variables, Docker build and safety checklist. No public deployment has been performed. The Docker runtime defaults to read-only API mode: set APP_WRITES_ENABLED=false and APP_SEED_ENABLED=false for a public recruiter demo. Local development defaults to CRUD enabled; authentication/authorization and dependency hardening are needed before making public writes available.

## Attribution

Built as a learning project following the [Telusko Spring 6 course](https://github.com/navinreddy20/spring6-course), with an adapted and redesigned React interface and a PostgreSQL-backed Spring Boot implementation. 

Portfolio: [Rohan Ghosal](https://rohan-portfolio-ruddy.vercel.app/)