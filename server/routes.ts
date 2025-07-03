import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertInvoiceSchema, 
  insertCommissionPaymentSchema, 
  insertStudentCommissionSchema,
  insertLedgerEntrySchema,
  insertBranchSchema,
  insertVendorSchema,
  insertHeadOfficeSchema,
  insertExchangeRateSchema,
  insertCommissionLifecycleSchema
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Dashboard stats
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Universities
  app.get("/api/universities", async (req, res) => {
    try {
      const universities = await storage.getUniversities();
      res.json(universities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch universities" });
    }
  });

  // Banks
  app.get("/api/banks", async (req, res) => {
    try {
      const banks = await storage.getBanks();
      res.json(banks);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch banks" });
    }
  });

  // Branches
  app.get("/api/branches", async (req, res) => {
    try {
      const branches = await storage.getBranches();
      res.json(branches);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch branches" });
    }
  });

  app.post("/api/branches", async (req, res) => {
    try {
      const validatedData = insertBranchSchema.parse(req.body);
      const branch = await storage.createBranch(validatedData);
      res.status(201).json(branch);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create branch" });
      }
    }
  });

  // Vendors
  app.get("/api/vendors", async (req, res) => {
    try {
      const vendors = await storage.getVendors();
      res.json(vendors);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch vendors" });
    }
  });

  app.post("/api/vendors", async (req, res) => {
    try {
      const validatedData = insertVendorSchema.parse(req.body);
      const vendor = await storage.createVendor(validatedData);
      res.status(201).json(vendor);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create vendor" });
      }
    }
  });

  // Head Office
  app.get("/api/head-office", async (req, res) => {
    try {
      const headOffice = await storage.getHeadOffice();
      res.json(headOffice);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch head office" });
    }
  });

  app.post("/api/head-office", async (req, res) => {
    try {
      const validatedData = insertHeadOfficeSchema.parse(req.body);
      const office = await storage.createHeadOffice(validatedData);
      res.status(201).json(office);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create head office" });
      }
    }
  });

  // Students
  app.get("/api/students", async (req, res) => {
    try {
      const { search } = req.query;
      let students;
      
      if (search && typeof search === 'string') {
        students = await storage.searchStudents(search);
      } else {
        students = await storage.getStudents();
      }
      
      res.json(students);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch students" });
    }
  });

  app.get("/api/students/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const student = await storage.getStudent(id);
      if (!student) {
        res.status(404).json({ message: "Student not found" });
        return;
      }
      res.json(student);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch student" });
    }
  });

  app.post("/api/students", async (req, res) => {
    try {
      const validatedStudent = insertStudentSchema.parse(req.body);
      const student = await storage.createStudent(validatedStudent);
      res.status(201).json(student);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create student" });
      }
    }
  });

  // Bulk import students
  app.post("/api/students/bulk-import", async (req, res) => {
    try {
      const { students } = req.body;
      if (!Array.isArray(students)) {
        res.status(400).json({ message: "Students must be an array" });
        return;
      }

      const importedStudents = [];
      let successCount = 0;
      let errorCount = 0;
      const errors: any[] = [];

      for (let i = 0; i < students.length; i++) {
        try {
          const studentData = students[i];
          
          // Convert string dates to Date objects
          if (studentData.firstPaymentDate && typeof studentData.firstPaymentDate === 'string') {
            studentData.firstPaymentDate = new Date(studentData.firstPaymentDate);
          }
          if (studentData.secondPaymentDate && typeof studentData.secondPaymentDate === 'string') {
            studentData.secondPaymentDate = new Date(studentData.secondPaymentDate);
          }
          if (studentData.thirdPaymentDate && typeof studentData.thirdPaymentDate === 'string') {
            studentData.thirdPaymentDate = new Date(studentData.thirdPaymentDate);
          }

          // Validate and create student
          const validatedStudent = insertStudentSchema.parse(studentData);
          const createdStudent = await storage.createStudent(validatedStudent);
          importedStudents.push(createdStudent);
          successCount++;
        } catch (error) {
          errorCount++;
          errors.push({
            row: i + 1,
            data: students[i],
            error: error instanceof z.ZodError ? error.errors : error.message
          });
        }
      }

      res.status(201).json({
        success: true,
        imported: successCount,
        failed: errorCount,
        errors: errors.length > 0 ? errors.slice(0, 10) : [], // Return first 10 errors
        students: importedStudents
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to import students" });
    }
  });

  app.put("/api/students/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedStudent = insertStudentSchema.parse(req.body);
      const student = await storage.updateStudent(id, validatedStudent);
      if (!student) {
        res.status(404).json({ message: "Student not found" });
        return;
      }
      res.json(student);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update student" });
      }
    }
  });

  app.delete("/api/students/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteStudent(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete student" });
    }
  });

  // Invoices
  app.get("/api/invoices", async (req, res) => {
    try {
      const invoices = await storage.getInvoices();
      res.json(invoices);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch invoices" });
    }
  });

  app.post("/api/invoices", async (req, res) => {
    try {
      const validatedData = insertInvoiceSchema.parse(req.body);
      const invoice = await storage.createInvoice(validatedData);
      res.status(201).json(invoice);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create invoice" });
      }
    }
  });

  app.patch("/api/invoices/:id/status", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;
      
      if (!status || !['pending', 'partially_paid', 'paid'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      const invoice = await storage.updateInvoiceStatus(id, status);
      res.json(invoice);
    } catch (error) {
      res.status(500).json({ message: "Failed to update invoice status" });
    }
  });

  // Commission Payments
  app.get("/api/commission-payments", async (req, res) => {
    try {
      const payments = await storage.getCommissionPayments();
      res.json(payments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch commission payments" });
    }
  });

  app.post("/api/commission-payments", async (req, res) => {
    try {
      const { payment, studentCommissions } = req.body;
      
      // Validate payment data
      const validatedPayment = insertCommissionPaymentSchema.parse(payment);
      
      // Validate student commissions
      const validatedCommissions = studentCommissions.map((commission: any) => 
        insertStudentCommissionSchema.parse(commission)
      );

      // Create the commission payment
      const createdPayment = await storage.createCommissionPayment(validatedPayment);

      // Create student commissions
      const createdCommissions = [];
      for (const commission of validatedCommissions) {
        const commissionWithPaymentId = {
          ...commission,
          paymentId: createdPayment.id,
        };
        const createdCommission = await storage.createStudentCommission(commissionWithPaymentId);
        createdCommissions.push(createdCommission);
      }

      res.status(201).json({
        payment: createdPayment,
        studentCommissions: createdCommissions,
      });
    } catch (error) {
      console.error('Commission payment creation error:', error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create commission payment" });
      }
    }
  });

  // Student Commissions
  app.get("/api/student-commissions/:paymentId", async (req, res) => {
    try {
      const paymentId = parseInt(req.params.paymentId);
      const commissions = await storage.getStudentCommissions(paymentId);
      res.json(commissions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch student commissions" });
    }
  });

  // Ledger entries
  app.get("/api/ledger", async (req, res) => {
    try {
      const { entityType, entityId } = req.query;
      const entries = await storage.getLedgerEntries(
        entityType as string,
        entityId ? parseInt(entityId as string) : undefined
      );
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch ledger entries" });
    }
  });

  // Alias for ledger entries (for frontend compatibility)
  app.get("/api/ledger-entries", async (req, res) => {
    try {
      const { entityType, entityId } = req.query;
      const entries = await storage.getLedgerEntries(
        entityType as string,
        entityId ? parseInt(entityId as string) : undefined
      );
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch ledger entries" });
    }
  });

  // Exchange Rates
  app.get("/api/exchange-rates", async (req, res) => {
    try {
      const rates = await storage.getExchangeRates();
      res.json(rates);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exchange rates" });
    }
  });

  app.get("/api/exchange-rates/current", async (req, res) => {
    try {
      const { from, to } = req.query;
      const rate = await storage.getCurrentExchangeRate(from as string, to as string);
      res.json(rate);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch current exchange rate" });
    }
  });

  app.post("/api/exchange-rates", async (req, res) => {
    try {
      const validatedData = insertExchangeRateSchema.parse(req.body);
      const rate = await storage.createExchangeRate(validatedData);
      res.status(201).json(rate);
    } catch (error) {
      console.error('Exchange rate creation error:', error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create exchange rate" });
      }
    }
  });

  // Commission Lifecycle Management
  app.get("/api/commission-lifecycle", async (req, res) => {
    try {
      const { invoiceId, paymentId } = req.query;
      const lifecycle = await storage.getCommissionLifecycle(
        invoiceId ? parseInt(invoiceId as string) : undefined,
        paymentId ? parseInt(paymentId as string) : undefined
      );
      res.json(lifecycle);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch commission lifecycle" });
    }
  });

  app.post("/api/commission-lifecycle", async (req, res) => {
    try {
      const validatedData = insertCommissionLifecycleSchema.parse(req.body);
      const lifecycle = await storage.createCommissionLifecycle(validatedData);
      res.status(201).json(lifecycle);
    } catch (error) {
      res.status(400).json({ message: "Invalid commission lifecycle data" });
    }
  });

  app.patch("/api/commission-lifecycle/:id/status", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, actualDate } = req.body;
      const lifecycle = await storage.updateCommissionLifecycleStatus(
        id, 
        status, 
        actualDate ? new Date(actualDate) : undefined
      );
      res.json(lifecycle);
    } catch (error) {
      res.status(400).json({ message: "Failed to update lifecycle status" });
    }
  });

  // Enhanced status updates for invoices and payments
  app.patch("/api/invoices/:id/status", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, paymentStatus } = req.body;
      const invoice = await storage.updateInvoiceStatus(id, status, paymentStatus);
      res.json(invoice);
    } catch (error) {
      res.status(400).json({ message: "Failed to update invoice status" });
    }
  });

  app.patch("/api/commission-payments/:id/status", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, distributionStatus } = req.body;
      const payment = await storage.updatePaymentStatus(id, status, distributionStatus);
      res.json(payment);
    } catch (error) {
      res.status(400).json({ message: "Failed to update payment status" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
