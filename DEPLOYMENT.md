# JobPortal deployment checklist — not yet deployed

Approve and push the reviewed local checkout before importing it into hosting services. Keep all three services on free/personal plans and check current quotas. Do not upload the real local database or password.

## 1. Neon PostgreSQL
1. Create a free project at https://console.neon.tech/ in a convenient region. Use a separate demo database and role, not SpringProject1.
2. Select Connect, choose Java/JDBC and preferably a direct connection for initial schema changes. Use TLS.
3. Copy only the host/database into DB_URL: jdbc:postgresql://YOUR-NEON-HOST/YOUR-DATABASE?sslmode=require (verify-full is stronger when the driver trust configuration supports it). Set DB_USERNAME and DB_PASSWORD separately, privately.
4. Initial backend start can create the schema with DB_DDL_AUTO=update. For later production changes use versioned migrations and DB_DDL_AUTO=validate.
5. Populate the demo via the Neon SQL Editor using synthetic sample records after the schema exists. Never enable public seed/write endpoints against a database with real data. Example:

    INSERT INTO job_post (post_id,post_profile,post_desc,req_experience,post_tech_stack)
    VALUES (1,'Java Developer','Build Spring Boot REST APIs',0,ARRAY['Java','Spring Boot','SQL']),
           (2,'Frontend Developer','Build responsive React interfaces',0,ARRAY['React','JavaScript'])
    ON CONFLICT (post_id) DO NOTHING;

## 2. Render backend
1. New > Web Service > import the approved GitHub JobPortal repository. Choose Docker runtime, Root Directory backend, Dockerfile Path ./Dockerfile, Docker build context ./ (relative to root).
2. Choose Free instance. Configure DB_URL, DB_USERNAME, DB_PASSWORD as private environment variables, PORT=10000, SERVER_ADDRESS=0.0.0.0, DB_DDL_AUTO=update for initial schema, APP_SEED_ENABLED=false and APP_WRITES_ENABLED=false.
3. APP_ALLOWED_ORIGINS must equal the exact Vercel HTTPS origin, comma-separated for multiple trusted origins. No wildcard, paths or trailing slash. Start with http://localhost:3000 until Vercel gives the domain, then replace/add the exact Vercel URL.
4. Health check path /jobPosts; deploy only after user approval. Confirm https://YOUR-BACKEND.onrender.com/jobPosts returns 200. In read-only mode POST, PUT and DELETE return 403, /load returns 404. Use a separate demo DB.
5. For a local Docker test when Docker Desktop is running: from backend run docker build -t jobportal-local .; use an isolated test DB and pass DB_URL, DB_USERNAME and DB_PASSWORD through env variables to docker run. Use host.docker.internal for Windows-host PostgreSQL from inside Docker, not localhost. Never pass credentials as build arguments.

## 3. Vercel frontend
1. Add New Project, import the same approved GitHub repository, select frontend as Root Directory and Create React App preset. Build command npm run build, output directory build, install npm ci.
2. Set REACT_APP_API_URL=https://YOUR-BACKEND.onrender.com (public URL only; never put DB secrets here).
3. Deploy on the personal Hobby plan after user approval. Copy the generated Vercel URL into Render APP_ALLOWED_ORIGINS, redeploy backend, then verify listing/search and deep links such as /edit/1. The vercel.json rewrite supports React Router.
4. Read-only public demo deliberately disables backend mutations. Add authentication and authorization before allowing public users to create/edit/delete real jobs.

## Official documentation and limits
- Neon plans: https://neon.com/docs/introduction/plans ; secure connections: https://neon.com/docs/connect/connect-securely
- Render Docker: https://render.com/docs/docker ; web services: https://render.com/docs/web-services ; free tier: https://render.com/docs/free
- Vercel CRA: https://vercel.com/docs/frameworks/frontend/create-react-app ; env vars: https://vercel.com/docs/environment-variables/framework-environment-variables ; Hobby: https://vercel.com/docs/plans/hobby
- Render Free sleeps after 15 minutes idle and shares 750 free instance hours per workspace/month; cold starts can take about a minute. Neon Free includes 100 CU-hours/project/month, 1 GB storage/project and 5 GB public network transfer/project/month as checked 29 Dec 2026; quotas can change. Vercel Hobby is personal/noncommercial.