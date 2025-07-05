import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { emailService } from "./email";
import { 
  insertInvoiceSchema, 
  insertCommissionPaymentSchema, 
  insertStudentCommissionSchema,
  insertLedgerEntrySchema,
  insertBranchSchema,
  insertBankSchema,
  insertVendorSchema,
  insertUniversitySchema,
  insertHeadOfficeSchema,
  insertExchangeRateSchema,
  insertCommissionLifecycleSchema,
  insertCommissionTierSchema,
  insertStudentSchema,
  insertUserSchema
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

  app.post("/api/universities", async (req, res) => {
    try {
      const validatedData = insertUniversitySchema.parse(req.body);
      const university = await storage.createUniversity(validatedData);
      res.status(201).json(university);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create university" });
      }
    }
  });

  app.put("/api/universities/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertUniversitySchema.parse(req.body);
      const university = await storage.updateUniversity(id, validatedData);
      if (!university) {
        return res.status(404).json({ message: "University not found" });
      }
      res.json(university);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update university" });
      }
    }
  });

  app.delete("/api/universities/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteUniversity(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete university" });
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

  app.post("/api/banks", async (req, res) => {
    try {
      const validatedData = insertBankSchema.parse(req.body);
      const bank = await storage.createBank(validatedData);
      res.status(201).json(bank);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create bank" });
      }
    }
  });

  app.put("/api/banks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertBankSchema.parse(req.body);
      const bank = await storage.updateBank(id, validatedData);
      if (!bank) {
        return res.status(404).json({ message: "Bank not found" });
      }
      res.json(bank);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update bank" });
      }
    }
  });

  app.delete("/api/banks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteBank(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete bank" });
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

  app.put("/api/vendors/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertVendorSchema.parse(req.body);
      const vendor = await storage.updateVendor(id, validatedData);
      if (!vendor) {
        return res.status(404).json({ message: "Vendor not found" });
      }
      res.json(vendor);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update vendor" });
      }
    }
  });

  app.delete("/api/vendors/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteVendor(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete vendor" });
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

  // Users
  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getUsers();
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const user = await storage.getUser(id);
      if (!user) {
        res.status(404).json({ message: "User not found" });
        return;
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const validatedUser = insertUserSchema.parse(req.body);
      const user = await storage.createUser(validatedUser);
      res.status(201).json(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create user" });
      }
    }
  });

  app.put("/api/users/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedUser = insertUserSchema.parse(req.body);
      const user = await storage.updateUser(id, validatedUser);
      if (!user) {
        res.status(404).json({ message: "User not found" });
        return;
      }
      res.json(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update user" });
      }
    }
  });

  app.delete("/api/users/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteUser(id);
      res.json({ message: "User deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete user" });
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
      console.log("Received student data:", req.body);
      console.log("Field names in request:", Object.keys(req.body));
      
      // Transform field names and handle empty strings before validation
      const transformedData = {
        ...req.body,
        // Transform string IDs to numbers
        universityId: req.body.universityId ? parseInt(req.body.universityId) : req.body.universityId,
        // Handle empty string conversion - remove empty strings to prevent validation errors
        netFee: req.body.netFee === '' ? undefined : req.body.netFee,
        totalCommissionGbp: req.body.totalCommissionGbp === '' ? undefined : req.body.totalCommissionGbp,
        commissionReceivedGbp: req.body.commissionReceivedGbp === '' ? undefined : req.body.commissionReceivedGbp,
        poundRate: req.body.poundRate === '' ? undefined : req.body.poundRate,
        commissionReceivedPkr: req.body.commissionReceivedPkr === '' ? undefined : req.body.commissionReceivedPkr,
        pending: req.body.pending === '' ? undefined : req.body.pending,
        secondPaymentReceivedGbp: req.body.secondPaymentReceivedGbp === '' ? undefined : req.body.secondPaymentReceivedGbp,
        secondPoundRate: req.body.secondPoundRate === '' ? undefined : req.body.secondPoundRate,
        secondCommissionReceivedPkr: req.body.secondCommissionReceivedPkr === '' ? undefined : req.body.secondCommissionReceivedPkr,
        secondPending: req.body.secondPending === '' ? undefined : req.body.secondPending,
        courseFee: req.body.courseFee === '' ? undefined : req.body.courseFee,
        commissionPercentage: req.body.commissionPercentage === '' ? undefined : req.body.commissionPercentage,
        scholarshipAmount: req.body.scholarshipAmount === '' ? undefined : req.body.scholarshipAmount,
        headOfficePercentage: req.body.headOfficePercentage === '' ? undefined : req.body.headOfficePercentage,
        branchPercentage: req.body.branchPercentage === '' ? undefined : req.body.branchPercentage
      };
      
      console.log("Transformed data:", transformedData);
      console.log("UniversityId after transformation:", transformedData.universityId, typeof transformedData.universityId);
      
      const validatedStudent = insertStudentSchema.parse(transformedData);
      console.log("Validated student data:", validatedStudent);
      const student = await storage.createStudent(validatedStudent);
      res.status(201).json(student);
    } catch (error) {
      console.error("Student creation error:", error);
      if (error instanceof z.ZodError) {
        console.error("Zod validation errors:", error.errors);
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create student", error: error instanceof Error ? error.message : 'Unknown error' });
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

  app.patch("/api/students/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { commissionPercentage } = req.body;
      
      if (commissionPercentage === undefined) {
        res.status(400).json({ message: "Commission percentage is required" });
        return;
      }

      const percentage = parseFloat(commissionPercentage);
      if (isNaN(percentage) || percentage < 0 || percentage > 100) {
        res.status(400).json({ message: "Commission percentage must be between 0 and 100" });
        return;
      }

      // Get the existing student first
      const existingStudent = await storage.getStudent(id);
      if (!existingStudent) {
        res.status(404).json({ message: "Student not found" });
        return;
      }

      // Update only the commission percentage
      const updatedStudent = await storage.updateStudent(id, {
        ...existingStudent,
        commissionPercentage: commissionPercentage.toString()
      });
      
      res.json(updatedStudent);
    } catch (error) {
      res.status(500).json({ message: "Failed to update student commission" });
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

  // Branch Payments
  app.post("/api/branch-payments", async (req, res) => {
    try {
      const { payment, studentCommissions } = req.body;
      
      // Calculate tax amount
      const totalAmountPKR = parseFloat(payment.totalAmountPKR);
      const taxPercentage = parseFloat(payment.taxPercentage);
      const taxAmountPKR = (totalAmountPKR * taxPercentage / 100).toFixed(2);
      
      const paymentData = {
        ...payment,
        universityId: null, // Branch payments don't have university
        taxAmountPKR: taxAmountPKR,
        type: "branch_payment",
        paymentDate: new Date(payment.paymentDate),
      };

      // Create the branch payment
      const createdPayment = await storage.createCommissionPayment(paymentData);

      // Create student commissions if provided
      const createdCommissions = [];
      if (studentCommissions && studentCommissions.length > 0) {
        for (const commission of studentCommissions) {
          if (commission.studentId && commission.studentId > 0) {
            const commissionWithPaymentId = {
              ...commission,
              paymentId: createdPayment.id,
            };
            const createdCommission = await storage.createStudentCommission(commissionWithPaymentId);
            createdCommissions.push(createdCommission);

            // Create ledger entries for each student commission
            await storage.createLedgerEntry({
              entityType: "student",
              entityId: commission.studentId,
              type: "credit",
              amountGBP: commission.amountGBP,
              amountPKR: commission.amountPKR,
              description: `Commission from branch payment #${createdPayment.id}`,
              referenceType: "student_commission",
              referenceId: createdCommission.id,
            });
          }
        }
      }

      res.status(201).json({
        payment: createdPayment,
        studentCommissions: createdCommissions,
      });
    } catch (error) {
      console.error('Branch payment creation error:', error);
      res.status(500).json({ message: "Failed to create branch payment" });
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

  // Email notification endpoints
  app.post("/api/notifications/payment-reminder", async (req, res) => {
    try {
      const { invoiceId, email } = req.body;
      
      // Get invoice details
      const invoice = await storage.getInvoice(invoiceId);
      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found" });
      }

      // Get related data
      const university = await storage.getUniversity(invoice.universityId);
      const student = await storage.getStudent(invoice.studentId);

      if (!university || !student) {
        return res.status(404).json({ message: "Related data not found" });
      }

      // Send payment reminder email
      const success = await emailService.sendPaymentReminder({
        to: email || 'finance@dunyaconsultants.com',
        studentName: student.name,
        universityName: university.name,
        invoiceAmount: `${invoice.currency} ${invoice.amount}`,
        dueDate: new Date(invoice.dueDate || invoice.createdAt).toLocaleDateString(),
        invoiceId: invoice.id,
      });

      res.json({ 
        success, 
        message: success ? 'Payment reminder sent successfully' : 'Failed to send payment reminder',
        emailService: emailService.isAvailable() ? 'active' : 'simulation_mode'
      });
    } catch (error) {
      console.error('Payment reminder error:', error);
      res.status(500).json({ message: "Failed to send payment reminder" });
    }
  });

  app.post("/api/notifications/payment-confirmation", async (req, res) => {
    try {
      const { paymentId, email } = req.body;
      
      // Get payment details
      const payment = await storage.getCommissionPayment(paymentId);
      if (!payment) {
        return res.status(404).json({ message: "Payment not found" });
      }

      // Get related data
      const university = await storage.getUniversity(payment.universityId);

      if (!university) {
        return res.status(404).json({ message: "University not found" });
      }

      // Send payment confirmation email
      const success = await emailService.sendPaymentConfirmation({
        to: email || 'finance@dunyaconsultants.com',
        studentName: 'Commission Payment', // Generic for commission payments
        universityName: university.name,
        paymentAmount: `${payment.currency} ${payment.amount}`,
        paymentDate: new Date(payment.receivedDate).toLocaleDateString(),
        paymentId: payment.id,
      });

      res.json({ 
        success, 
        message: success ? 'Payment confirmation sent successfully' : 'Failed to send payment confirmation',
        emailService: emailService.isAvailable() ? 'active' : 'simulation_mode'
      });
    } catch (error) {
      console.error('Payment confirmation error:', error);
      res.status(500).json({ message: "Failed to send payment confirmation" });
    }
  });

  app.post("/api/notifications/overdue-notice", async (req, res) => {
    try {
      const { invoiceId, email } = req.body;
      
      // Get invoice details
      const invoice = await storage.getInvoice(invoiceId);
      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found" });
      }

      // Get related data
      const university = await storage.getUniversity(invoice.universityId);
      const student = await storage.getStudent(invoice.studentId);

      if (!university || !student) {
        return res.status(404).json({ message: "Related data not found" });
      }

      // Calculate days past due
      const dueDate = new Date(invoice.dueDate || invoice.createdAt);
      const today = new Date();
      const daysPastDue = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));

      // Send overdue notification email
      const success = await emailService.sendOverdueNotification({
        to: email || 'finance@dunyaconsultants.com',
        studentName: student.name,
        universityName: university.name,
        invoiceAmount: `${invoice.currency} ${invoice.amount}`,
        daysPastDue: Math.max(0, daysPastDue),
        invoiceId: invoice.id,
      });

      res.json({ 
        success, 
        message: success ? 'Overdue notice sent successfully' : 'Failed to send overdue notice',
        emailService: emailService.isAvailable() ? 'active' : 'simulation_mode',
        daysPastDue: Math.max(0, daysPastDue)
      });
    } catch (error) {
      console.error('Overdue notice error:', error);
      res.status(500).json({ message: "Failed to send overdue notice" });
    }
  });

  // Check email service status
  app.get("/api/notifications/status", (req, res) => {
    res.json({
      isAvailable: emailService.isAvailable(),
      mode: emailService.isAvailable() ? 'sendgrid_active' : 'simulation_mode',
      message: emailService.isAvailable() 
        ? 'Email service is configured and ready'
        : 'Email service is in simulation mode (check console logs for email content)'
    });
  });

  // Reminders API
  app.get("/api/reminders", async (req, res) => {
    try {
      const reminders = await storage.getSystemReminders();
      res.json(reminders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch reminders" });
    }
  });

  // Commission Tiers API
  app.get("/api/commission-tiers", async (req, res) => {
    try {
      const universityId = req.query.universityId ? parseInt(req.query.universityId as string) : undefined;
      const tiers = await storage.getCommissionTiers(universityId);
      res.json(tiers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch commission tiers" });
    }
  });

  app.post("/api/commission-tiers", async (req, res) => {
    try {
      const validatedData = insertCommissionTierSchema.parse(req.body);
      const tier = await storage.createCommissionTier(validatedData);
      res.status(201).json(tier);
    } catch (error) {
      res.status(400).json({ message: "Invalid commission tier data" });
    }
  });

  app.put("/api/commission-tiers/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertCommissionTierSchema.parse(req.body);
      const tier = await storage.updateCommissionTier(id, validatedData);
      if (!tier) {
        res.status(404).json({ message: "Commission tier not found" });
        return;
      }
      res.json(tier);
    } catch (error) {
      res.status(400).json({ message: "Invalid commission tier data" });
    }
  });

  app.delete("/api/commission-tiers/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteCommissionTier(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete commission tier" });
    }
  });

  // Commission Calculation API
  app.post("/api/calculate-commission", async (req, res) => {
    try {
      const { universityId, studentCount, feePerStudent } = req.body;
      
      if (!universityId || !studentCount || !feePerStudent) {
        res.status(400).json({ message: "Missing required parameters: universityId, studentCount, feePerStudent" });
        return;
      }

      const calculation = await storage.calculateCommission(
        parseInt(universityId), 
        parseInt(studentCount), 
        parseFloat(feePerStudent)
      );
      
      res.json(calculation);
    } catch (error) {
      console.error('Commission calculation error:', error);
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to calculate commission" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
