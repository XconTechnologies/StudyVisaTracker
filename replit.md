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

## Entity Mapping & Ledger System

The system now supports comprehensive entity management and financial tracking across five key entity types:

### Entity Types
1. **Students**: Individual clients seeking study visas
2. **Branches**: Regional offices (Lahore, Karachi, Islamabad, Faisalabad, Rawalpindi)
3. **Universities**: Partner institutions providing education services
4. **Vendors**: Service providers (legal, marketing, IT, translation, office supplies)
5. **Head Office**: Central administration and coordination

### Advanced Ledger Features
- **Double-entry bookkeeping**: All transactions create proper debit/credit entries
- **Multi-entity transactions**: Track financial flows between different entity types
- **Branch-wise accounting**: Each transaction can be attributed to specific branches
- **Vendor expense tracking**: Monitor payments to service providers
- **Inter-branch transfers**: Record fund movements between offices
- **Real-time balancing**: Automatic calculation of entity balances

### Transaction Types
- Commission payments (student ↔ university)
- Operational expenses (branch ↔ vendor)
- Inter-branch transfers
- Head office expenses
- Tax deductions and calculations

### Entity Mapping Dashboard
- Entity overview with financial summaries
- Real-time transaction monitoring
- Relationship mapping visualization
- Balance tracking per entity type
- Transaction history and patterns

## Advanced Reporting & Analytics

The system now includes comprehensive reporting capabilities with interactive charts and analytics:

### Chart Types & Visualizations
- **Area Charts**: Monthly revenue trends with GBP/PKR breakdown
- **Bar Charts**: Payment volume analysis and university performance
- **Pie Charts**: Invoice status distribution and bank usage analysis
- **Line Charts**: Exchange rate trends over time
- **Horizontal Bar Charts**: University performance rankings

### Analytics Features
- **Overview Dashboard**: Key performance indicators with trend analysis
- **Monthly Trends**: Revenue patterns and seasonal analysis
- **University Analysis**: Performance rankings and detailed statistics
- **Bank Analysis**: Usage patterns and market share breakdown
- **Invoice Analytics**: Status distribution and value analysis
- **Exchange Rate Tracking**: Historical trends and volatility analysis

### Interactive Features
- **Multi-tab Interface**: Organized by analysis type (Overview, Trends, Universities, Banks, Invoices)
- **Real-time Data**: Live updates from database with responsive charts
- **Export Capabilities**: PDF and Excel export for all report types
- **Performance Metrics**: Detailed KPIs with percentage calculations
- **Color-coded Charts**: Professional color schemes for better data visualization

### Technical Implementation
- **Recharts Library**: Professional charting with responsive design
- **useMemo Hook**: Optimized calculations for large datasets
- **Real-time Analytics**: Live data processing and chart updates
- **Mobile Responsive**: Charts adapt to different screen sizes

## Portal Categories

The system now supports three official portal categories with their associated universities:

### 🟩 ADVENTUS Portal (Green)
- London Metropolitan University
- Glasgow Caledonian University (GCU)
- Ulster University (QA)
- Leeds Beckett University
- Northumbria University
- University of Salford
- University of Sunderland
- London South Bank University (LSBU)
- University of Suffolk
- UWE Bristol
- University of Chester
- Edge Hill University
- Robert Gordon University
- Royal Holloway, University of London
- University of Surrey

### 🟦 CRIZAC Portal (Blue)
- Lincoln University
- Buckinghamshire New University
- Coventry University
- De Montfort University
- Hertfordshire University
- Essex University
- University of Greenwich
- University of Stirling
- Middlesex University
- Nottingham Trent University
- Liverpool John Moores University
- University of West London
- Aston University
- University of Hull - London
- University of East London
- Brunel University London
- Anglia Ruskin University
- Roehampton University
- University of Derby
- Bedfordshire University
- Staffordshire University
- Birmingham City University

### 🟧 DIRECT Portal (Orange)
- University of Northampton
- Canterbury Christ Church University (CCCU)
- University of Gloucestershire (UOG)
- University for the Creative Arts (UCA)
- University of Law (ULAW)
- Bangor University
- Leeds Trinity University
- Heriot-Watt University
- Ulster University (Belfast)
- Teesside University
- University of Huddersfield
- University of East Anglia
- Anglia Ruskin University
- QA Northumbria

## Email Notification System

The system now includes a comprehensive email notification service for payment management:

### Features
- **Payment Reminders**: Automated reminders for pending invoice payments
- **Payment Confirmations**: Instant confirmations when payments are processed
- **Overdue Notifications**: Urgent alerts for payments past due date
- **Flexible Configuration**: Works with or without SendGrid API key

### Technical Implementation
- **SendGrid Integration**: Professional email service with HTML templates
- **Simulation Mode**: Console logging when API key not provided
- **REST API Endpoints**: `/api/notifications/` for all email functions
- **Email Templates**: Professional branded templates with invoice/payment details
- **Error Handling**: Graceful fallback to simulation mode

### Email Types
1. **Payment Reminder**: Standard notification for upcoming due dates
2. **Payment Confirmation**: Success notification with transaction details
3. **Overdue Notice**: Urgent notification with days past due calculation

## Enhanced Commission Payment System

The commission payment recording system now includes advanced vendor integration:

### Vendor Integration Features
- **Optional Vendor Selection**: Choose from portal vendors (CRIZAC, ADVENTUS, DIRECT) or regular vendors
- **Automatic University Filtering**: When a vendor is selected, university list filters to show only associated universities
- **Real-time Exchange Rate Integration**: Automatically fetches and displays current GBP/PKR exchange rates
- **Automatic PKR Calculation**: Enter GBP amount and exchange rate to automatically calculate PKR equivalent
- **Visual Calculation Display**: Real-time calculation preview showing the conversion formula

### Enhanced User Experience
- **Portal Type Indicators**: Vendors display with (PORTAL) or (VENDOR) labels for easy identification
- **Current Rate Display**: Shows live exchange rate beneath the rate input field
- **Smart University Filtering**: Universities automatically filter based on vendor's portal associations
- **Calculation Preview**: Blue highlighted box showing "£X × Rate = ₨Y" calculation in real-time

### Technical Implementation
- **Vendor-University Mapping**: Uses vendor.universities array to filter available universities
- **useEffect Hooks**: Auto-populate exchange rates and calculate PKR amounts
- **Form Validation**: Enhanced validation with vendor-specific university filtering
- **API Integration**: Seamless integration with existing exchange rate and vendor management systems

## Changelog

Changelog:
- July 02, 2025. Initial setup with invoice and commission management
- July 02, 2025. Enhanced entity mapping system with branches, vendors, head office
- July 02, 2025. Comprehensive ledger system with multi-entity double-entry bookkeeping
- July 02, 2025. Added Entity Mapping dashboard for relationship visualization
- July 02, 2025. Implemented advanced reporting with interactive charts and analytics using Recharts
- July 03, 2025. Complete student management system with Excel import/export capabilities
- July 03, 2025. Updated portal categories with complete university lists (ADVENTUS, CRIZAC, DIRECT) and color-coded badges
- July 03, 2025. Implemented comprehensive email notification system for payment reminders and confirmations
- July 03, 2025. Enhanced commission payment system with vendor integration, automatic university filtering, real-time exchange rate calculation, and GBP/PKR conversion preview
- July 03, 2025. Successfully implemented enhanced branch payment system with student association capabilities, allowing tracking of individual student commissions per branch payment with automatic PKR calculation and ledger integration
- July 04, 2025. Implemented secure dashboard with System Reminders section restored - removed all confidential financial data (Recent Invoices, Currency Converter, Exchange Rates, Upcoming Payments) while maintaining operational reminders with live data for monitoring bank receipts, unpaid branches, overdue invoices, and vendor conflicts
- July 04, 2025. Completed comprehensive professional Reports section with advanced analytics including six analytical tabs (Dashboard, Trends, Universities, Portals, Banks, Geography), interactive charts (area, bar, pie, line, composed), advanced filtering system, KPI dashboard, export functionality, and real-time data processing
- July 04, 2025. Successfully completed comprehensive system testing with "Test DC" entries across all management modules - validated all dashboard widgets, management fields, API endpoints, data relationships, and reporting functionality with Test DC University (CRIZAC portal), Test DC Student, Test DC Bank, Test DC Invoice (£5,000), Test DC Vendor, and Test DC Branch
- July 04, 2025. Implemented complete portal university categorization with all 51 UK universities properly organized into three portal systems: CRIZAC (22 universities - Blue), ADVENTUS (15 universities - Green), and DIRECT (14 universities - Orange) with comprehensive vendor integration and university mapping for automated filtering and commission processing
- July 04, 2025. Fixed university management page SelectItem error and redesigned vendor management with unique portal-focused layout - removed contact fields (phone, email, contact person) and created tabbed interface showing universities grouped by portal with color-coded cards and overview statistics
- July 04, 2025. Redesigned university management page with portal-focused layout showing vendor relationships - created tabbed interface with color-coded university cards for each portal (CRIZAC Blue, ADVENTUS Green, DIRECT Orange), added portal overview cards showing university counts and vendor status, implemented search across all portals, and added edit/delete actions directly on university cards
- July 04, 2025. Redesigned banking network management with modern branch-focused layout - grouped banks by branch relationships with overview cards showing total banks, branch-linked banks, independent banks, and SWIFT-enabled banks, created tabbed interface for filtering and enhanced card displays with branch information
- July 04, 2025. Redesigned receipt management with digital receipt system - implemented status-based organization (pending, processed, failed, review) with color-coded cards, added advanced filtering by bank/type/status, integrated receipt viewing with download/print functionality, and created tabbed interface for different receipt categories
- July 04, 2025. Redesigned invoice management with comprehensive portal integration - created status-based organization with color-coded cards for pending/paid/overdue invoices, added portal-specific filtering and grouping, implemented timeline view for chronological invoice tracking, and enhanced invoice viewing with detailed modal dialogs
- July 05, 2025. Simplified student registration form - removed Academic tab completely, moved Course field to Basic Info tab alongside other core student information, implemented auto-generated Sr No. system (DC-0001, DC-0002, etc.), and updated branch selection to use admin-added branches from database instead of hardcoded options
- July 05, 2025. Removed all branch functionality from the system - deleted all 23 branches from database, updated related tables (banks, commission_payments, ledger_entries) to remove branch references, and cleaned up foreign key constraints
- July 05, 2025. Restored branch selection field in student registration form - branch field is now required and will populate with any branches added through the branch management system
- July 05, 2025. Fixed critical student registration validation errors - updated database schema to support auto-generated Sr No. format (DC-0001), enhanced form validation to handle empty strings in numeric fields, implemented proper string-to-number conversion for universityId, and restored full functionality of branch selection field with comprehensive error handling
- July 05, 2025. Completely redesigned student management interface from card-based to professional table layout - implemented comprehensive 14-column table view showing Sr No., Student Name, Student ID, Branch, Portal, University, Course, Intake, Course Fee, Commission %, Total Commission (GBP), Received (GBP), Status, and Actions across all tabs (Overview, By Portal, By Branch, By University) with sortable column headers and enhanced visual design with icons and badges

## User Preferences

Preferred communication style: Simple, everyday language.