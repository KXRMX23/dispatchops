DispatchOps 🚚

Logistics & Delivery Management Platform

A full-stack logistics and delivery management platform built to streamline delivery operations through centralized delivery management, driver assignment, availability tracking, and role-based dashboards.

Project Status: Completed & Deployed

🌐 Live Application

* Frontend: https://dispatchops-frontend.vercel.app/
* Backend: https://dispatchops-backend-z35j.onrender.com/
* GitHub: https://github.com/KXRMX23/dispatchops

📌 Overview

DispatchOps is designed to simplify logistics operations by providing a centralized platform for managing deliveries, drivers, and dispatch assignments.

The application supports three user roles — ADMIN, DISPATCHER, and DRIVER — each with role-specific access and functionality.

It provides a complete delivery workflow, from delivery creation and driver assignment to pickup, transit, and final delivery confirmation.

✨ Key Features

🔐 Authentication & Authorization

* User registration and login.
* JWT-based authentication.
* Protected API routes.
* Role-Based Access Control (RBAC).
* Separate dashboards based on user roles.

📦 Delivery Management

* Create and manage deliveries.
* Generate unique tracking numbers.
* View delivery information.
* Update delivery statuses.
* Support delivery cancellation.
* Validate delivery status transitions.

🚗 Driver Management

* Create driver profiles linked to registered driver accounts.
* Manage driver information and vehicle details.
* Track driver availability.
* Activate and deactivate drivers.
* View driver status and availability.

🚚 Dispatch & Assignment

* Assign deliveries to available drivers.
* Reassign deliveries when required.
* Prevent invalid driver assignments.
* Monitor active dispatches.
* Manage assignment status.

📊 Role-Based Dashboards

ADMIN

* User management.
* Administrative access and controls.
* Manage platform operations.

DISPATCHER

* Manage deliveries and drivers.
* Assign and reassign deliveries.
* Monitor available drivers.
* View operational dashboard statistics.

DRIVER

* View assigned deliveries.
* Access recipient and delivery information.
* Update delivery progress.
* Mark deliveries as picked up, in transit, and delivered.

🛠️ Technology Stack

Layer	Technologies
Frontend	React, TypeScript, Vite
Backend	Node.js, Express.js, TypeScript
Database	PostgreSQL
ORM	Prisma
Authentication	JWT
Deployment	Vercel, Render
Database Hosting	Neon PostgreSQL
Version Control	Git, GitHub

🏗️ Architecture

DispatchOps follows a modular full-stack architecture.

* Frontend: React application providing role-based user interfaces.
* Backend: RESTful APIs built with Express.js and TypeScript.
* Database: PostgreSQL for persistent application data.
* ORM: Prisma for database access and schema management.
* Authentication: JWT-based authentication and authorization middleware.

🔄 Delivery Lifecycle

The application supports the following delivery lifecycle:

1. PENDING — Delivery created.
2. ASSIGNED — Delivery assigned to a driver.
3. PICKED_UP — Driver collects the package.
4. IN_TRANSIT — Package is on its way.
5. DELIVERED — Delivery successfully completed.
6. CANCELLED — Delivery cancelled.

⚙️ Local Development Setup

Prerequisites

* Node.js
* npm
* PostgreSQL database
* Git

1. Clone the repository

git clone https://github.com/KXRMX23/dispatchops.git
cd dispatchops

2. Backend Setup

cd backend
npm install

Configure the backend environment variables using your local configuration:

DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000

Run the backend using the development script configured in backend/package.json.

3. Frontend Setup

Open another terminal:

cd frontend
npm install

Configure the frontend API base URL to point to your local backend.

Run the frontend using the development script configured in frontend/package.json.

☁️ Deployment

The production application is deployed using:

* Frontend: Vercel
* Backend: Render
* Database: Neon PostgreSQL

The frontend communicates with the deployed backend APIs, which use the hosted PostgreSQL database.

🎯 Project Objectives

This project demonstrates practical experience in:

* Full-stack application development.
* REST API design and implementation.
* Database design and ORM integration.
* JWT authentication and RBAC.
* Relational database management.
* Delivery lifecycle management.
* Driver assignment and availability logic.
* Cloud application deployment.
* Production environment configuration.

👨‍💻 Author

K. Ritvick Sai

GitHub: https://github.com/KXRMX23

⸻

Built as a full-stack portfolio project to demonstrate backend engineering, frontend integration, database management, authentication, and deployment skills.
