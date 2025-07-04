import { db } from "./db";
import { 
  users, 
  universities, 
  banks, 
  vendors, 
  students, 
  invoices, 
  branches, 
  headOffice, 
  exchangeRates,
  commissionPayments,
  studentCommissions,
  ledgerEntries
} from "@shared/schema";

export async function seedDatabase() {
  console.log("🌱 Starting database seeding...");

  try {
    // Seed Users
    await db.insert(users).values([
      {
        username: "admin",
        password: "password123",
        name: "Admin User",
        role: "Admin",
        isActive: true
      },
      {
        username: "accountant1",
        password: "password123", 
        name: "Sarah Ahmed",
        role: "Accountant",
        isActive: true
      },
      {
        username: "counselor1",
        password: "password123",
        name: "Ahmed Khan",
        role: "Counselor", 
        isActive: true
      },
      {
        username: "branch_mgr1",
        password: "password123",
        name: "Fatima Ali",
        role: "Branch Manager",
        isActive: true
      }
    ]).onConflictDoNothing();

    // Seed Universities with Portal Categories
    await db.insert(universities).values([
      {
        name: "London Metropolitan University",
        country: "UK",
        commissionRate: "12.5",
        isActive: true
      },
      {
        name: "Coventry University", 
        country: "UK",
        commissionRate: "15.0",
        isActive: true
      },
      {
        name: "University of Northampton",
        country: "UK", 
        commissionRate: "10.0",
        isActive: true
      },
      {
        name: "Glasgow Caledonian University",
        country: "UK",
        commissionRate: "13.5", 
        isActive: true
      },
      {
        name: "Lincoln University",
        country: "UK",
        commissionRate: "11.0",
        isActive: true
      }
    ]).onConflictDoNothing();

    // Seed Banks
    await db.insert(banks).values([
      {
        name: "Meezan Bank",
        code: "MEEZA",
        branchId: 1,
        iban: "PK36MEZA00003210001234",
        remarks: "Primary business account",
        isActive: true
      },
      {
        name: "HBL Bank",
        code: "HABB",
        branchId: 2, 
        iban: "PK21HABB00007890123456",
        remarks: "Secondary account for international transfers",
        isActive: true
      },
      {
        name: "UBL Bank",
        code: "UNIL",
        branchId: 3,
        iban: "PK47UNIL00009876543210", 
        remarks: "Branch-specific account",
        isActive: true
      },
      {
        name: "Allied Bank",
        code: "ABPA",
        branchId: 4,
        iban: "PK63ABPA00001122334455",
        remarks: "Emergency backup account",
        isActive: true
      }
    ]).onConflictDoNothing();

    // Seed Vendors with Portal Types
    await db.insert(vendors).values([
      {
        name: "CRIZAC",
        type: "PORTAL",
        universities: ["Coventry University", "Lincoln University", "De Montfort University"],
        contactPerson: "John Smith",
        contactEmail: "contact@crizac.com", 
        contactPhone: "+44-123-456-789",
        address: "123 Business Street, London, UK",
        taxId: "GB123456789",
        paymentTerms: "Net 30 days",
        isActive: true
      },
      {
        name: "ADVENTUS",
        type: "PORTAL", 
        universities: ["London Metropolitan University", "Glasgow Caledonian University"],
        contactPerson: "Sarah Wilson",
        contactEmail: "support@adventus.io",
        contactPhone: "+44-987-654-321",
        address: "456 Portal Avenue, Manchester, UK", 
        taxId: "GB987654321",
        paymentTerms: "Net 15 days",
        isActive: true
      },
      {
        name: "DIRECT",
        type: "PORTAL",
        universities: ["University of Northampton", "Canterbury Christ Church University"],
        contactPerson: "Mike Johnson", 
        contactEmail: "admin@direct-portal.co.uk",
        contactPhone: "+44-555-123-456",
        address: "789 Direct Lane, Birmingham, UK",
        taxId: "GB555123456", 
        paymentTerms: "Net 45 days",
        isActive: true
      },
      {
        name: "Legal Advisory Services",
        type: "VENDOR",
        universities: [],
        contactPerson: "Barrister Ahmed",
        contactEmail: "legal@advisory.pk", 
        contactPhone: "+92-21-123-4567",
        address: "Legal Plaza, Karachi, Pakistan",
        taxId: "PK12345678",
        paymentTerms: "Due on receipt",
        isActive: true
      },
      {
        name: "IT Solutions Pro", 
        type: "VENDOR",
        universities: [],
        contactPerson: "Tech Manager",
        contactEmail: "support@itsolutions.pk",
        contactPhone: "+92-42-987-6543",
        address: "Tech Hub, Lahore, Pakistan",
        taxId: "PK87654321",
        paymentTerms: "Net 30 days", 
        isActive: true
      }
    ]).onConflictDoNothing();

    // Seed Branches
    await db.insert(branches).values([
      {
        name: "Lahore Main Branch",
        location: "Lahore",
        manager: "Fatima Ali",
        isActive: true
      },
      {
        name: "Karachi Branch", 
        location: "Karachi", 
        manager: "Hassan Ahmed",
        isActive: true
      },
      {
        name: "Islamabad Branch",
        location: "Islamabad",
        manager: "Ayesha Khan", 
        isActive: true
      },
      {
        name: "Faisalabad Branch",
        location: "Faisalabad",
        manager: "Muhammad Ali",
        isActive: true
      }
    ]).onConflictDoNothing();

    // Seed Head Office
    await db.insert(headOffice).values([
      {
        name: "Dunya Consultants Head Office",
        location: "Lahore",
        address: "123 Main Street, Gulberg, Lahore, Pakistan",
        contactEmail: "admin@dunyaconsultants.com", 
        contactPhone: "+92-42-123-4567"
      }
    ]).onConflictDoNothing();

    // Seed Students
    await db.insert(students).values([
      {
        srNo: 1,
        name: "Ali Hassan",
        dcId: "DC001",
        universityId: 1,
        counselorId: 3,
        intake: "Spring 2024",
        isActive: true
      },
      {
        srNo: 2,
        name: "Fatima Ahmed",
        dcId: "DC002",
        universityId: 2,
        counselorId: 3,
        intake: "Fall 2024",
        isActive: true
      },
      {
        srNo: 3, 
        name: "Muhammad Khan",
        dcId: "DC003",
        universityId: 3, 
        counselorId: 3,
        intake: "Spring 2024", 
        isActive: true
      },
      {
        srNo: 4,
        name: "Ayesha Malik",
        dcId: "DC004",
        universityId: 4,
        counselorId: 3,
        intake: "Fall 2024",
        isActive: true
      }
    ]).onConflictDoNothing();

    // Seed Exchange Rates
    await db.insert(exchangeRates).values([
      {
        fromCurrency: "GBP",
        toCurrency: "PKR", 
        rate: "365.50",
        createdAt: new Date()
      },
      {
        fromCurrency: "USD",
        toCurrency: "PKR",
        rate: "278.25", 
        createdAt: new Date()
      }
    ]).onConflictDoNothing();

    // Seed Sample Invoices
    await db.insert(invoices).values([
      {
        invoiceNumber: "INV-2024-001",
        universityId: 1,
        amountGBP: "5000.00",
        amountPKR: "1827500.00", 
        invoiceDate: new Date("2024-01-15"),
        dueDate: new Date("2024-02-15"),
        status: "Pending",
        paymentStatus: "Unpaid",
        remarks: "Q1 commission payment"
      },
      {
        invoiceNumber: "INV-2024-002", 
        universityId: 2,
        amountGBP: "7500.00",
        amountPKR: "2741250.00",
        invoiceDate: new Date("2024-01-20"),
        dueDate: new Date("2024-02-20"),
        status: "Paid", 
        paymentStatus: "Paid",
        remarks: "Q1 commission payment - PAID"
      },
      {
        invoiceNumber: "INV-2024-003",
        universityId: 3,
        amountGBP: "3000.00",
        amountPKR: "1096500.00",
        invoiceDate: new Date("2024-02-01"), 
        dueDate: new Date("2024-03-01"),
        status: "Partially Paid",
        paymentStatus: "Partial",
        remarks: "Q1 commission payment - 50% received"
      }
    ]).onConflictDoNothing();

    console.log("✅ Database seeding completed successfully!");
    
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}