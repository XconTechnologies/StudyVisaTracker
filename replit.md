# Dunya Consultants - Study Visa Accounting & Commission System

## Overview

This is a comprehensive accounting and commission management system for Dunya Consultants, a study visa consultancy firm. The system manages invoice tracking from universities, commission payment processing, student mapping, and financial reporting. It's built as a full-stack web application with a React frontend and Express.js backend, using PostgreSQL as the database with Drizzle ORM for data management.

## System Architecture

The application follows a modern full-stack architecture with clear separation of concerns:

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Library**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with CSS variables for theming
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for REST API
- **Database**: PostgreSQL (configured for Neon serverless)
- **ORM**: Drizzle ORM with Drizzle Kit for migrations
- **Session Management**: Connect-pg-simple for PostgreSQL session store
- **Build Tool**: ESBuild for production bundling

### Database Design
The system uses a relational database structure with the following core entities:
- **Users**: Admin, accounts staff, branch staff, and counselors
- **Universities**: Partner institutions
- **Banks**: Financial institutions for payment processing
- **Students**: Client records with university and counselor assignments
- **Invoices**: University billing records with multi-currency support
- **Commission Payments**: Payment processing from universities
- **Student Commissions**: Individual student commission mappings
- **Ledger Entries**: Financial transaction records

## Key Components

### Module 1: Invoice Management
- Manual invoice entry from universities
- Multi-currency support (PKR/GBP)
- Invoice status tracking (Pending, Partially Paid, Paid)
- File attachment support for invoice documents
- Automated reminder system for unpaid invoices

### Module 2: Commission Payment Processing
- Dedicated payment entry forms for university transfers
- Automatic tax calculation and deduction
- Multi-currency conversion handling
- Student-wise commission mapping
- Bank account reconciliation

### Module 3: Student Management
- Comprehensive student profiles
- University and counselor assignments
- Intake period tracking
- Commission allocation per student

### Module 4: Reporting & Analytics
- Dashboard with key financial metrics
- Payment status summaries
- University-wise performance reports
- Financial ledger management

## Data Flow

1. **Invoice Creation**: Admins manually enter invoices received from universities
2. **Payment Processing**: When payments are received, they're logged with tax calculations
3. **Commission Mapping**: Payments are distributed among students with individual commission amounts
4. **Ledger Updates**: All financial transactions are recorded in the ledger
5. **Status Tracking**: Invoice and payment statuses are updated throughout the process
6. **Reporting**: Aggregated data is presented in dashboards and reports

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL serverless connection
- **drizzle-orm**: Type-safe database operations
- **@tanstack/react-query**: Server state management
- **react-hook-form**: Form handling and validation
- **zod**: Schema validation
- **@radix-ui/***: Accessible UI primitives
- **tailwindcss**: Utility-first CSS framework

### Development Tools
- **tsx**: TypeScript execution for development
- **vite**: Frontend build tool with HMR
- **@replit/vite-plugin-runtime-error-modal**: Development error handling
- **@replit/vite-plugin-cartographer**: Replit integration

## Deployment Strategy

The application is designed for deployment on Replit with the following build process:

### Development
- Frontend: Vite dev server with HMR
- Backend: tsx for TypeScript execution
- Database: Neon PostgreSQL serverless

### Production
- Frontend: Static build output to `dist/public`
- Backend: ESBuild bundle to `dist/index.js`
- Database: Production PostgreSQL connection
- Session storage: PostgreSQL-backed sessions

### Environment Configuration
- `DATABASE_URL`: PostgreSQL connection string
- `NODE_ENV`: Environment flag for development/production
- Session configuration for secure authentication

## Changelog

Changelog:
- July 02, 2025. Initial setup

## User Preferences

Preferred communication style: Simple, everyday language.