# my-backend-api

Day2
Install Express and its TS types
npm install express
npm install -D @types/express
Day3
TS Interface
Route Parameter(:id) with multiple reqs
Check 404 not found error
Day4
Create first post request 
Sending data from Postman and check the status using POST and GET
Day5
Added Zod input validation
Adding clean JSON error Hadling
Day6
Adding PostgreSQL database
Test in Dbeaver that PostgreSQL is Connected
Day7
Adding Prisma ORM to setup DB tables
Added dotenv to connect DB and Prisma
Day 8
Connected POST and GET endpoints and checked its respose
Complete CRUD with PATCH, DELETE, and 409 duplicate check"
Day9
Added .dockerignore, production build scripts, and Dockerfile
Day10
Multi-stage production Dockerfile with non-root user
Day11
Added docker-compose with healthcheck and auto-migrations
Day12
The container keeps restarting and the API is down—how would you debug this, step by step?
docker compose logs api --tail=25
Wrong Network hostname
P1000 means a network connection has been established, but the username/password is incorrect; P1001 means the container is unable to reach the DB server (due to an incorrect hostname, wrong port, or because the DB container is down).
Day13
Automated Testing & Poslish
Vitest aur Supertest install
Day14
Added database-backed happy-path CRUD integration tests
Day15
Handling negative edge cases, to handle server crash