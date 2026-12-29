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

Prerequisites: Java 17+, Node.js and npm, PostgreSQL. Create a PostgreSQL database named SpringProject1, or provide your own database URL.

### Backend (PowerShell)

    cd backend
    $env:DB_URL = "jdbc:postgresql://localhost:5432/SpringProject1"
    $env:DB_USERNAME = "postgres"
    $env:DB_PASSWORD = "<your-local-password>"
    .\mvnw.cmd spring-boot:run

The REST API starts at http://localhost:8080. Hibernate creates/updates the schema. To load the sample data into an empty demo database, call GET /load once; it can replace existing rows with the sample IDs.

### Frontend

In another terminal:

    cd frontend
    npm ci
    npm start

Open http://localhost:3000. For tests and production build:

    npm test -- --watchAll=false --runInBand
    npm run build

### REST endpoints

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

The frontend supports REACT_APP_API_URL. Choose a hosted PostgreSQL database, configure backend environment variables, and allow your frontend origin through CORS. The current local-development CORS setting allows localhost:3000. This demo is not authenticated; before exposing it publicly, protect write operations or use an isolated disposable demo database. Never commit live credentials.

## Attribution

Built as a learning project following the [Telusko Spring 6 course](https://github.com/navinreddy20/spring6-course), with an adapted and redesigned React interface and a PostgreSQL-backed Spring Boot implementation. 

Portfolio: [Rohan Ghosal](https://rohan-portfolio-ruddy.vercel.app/)