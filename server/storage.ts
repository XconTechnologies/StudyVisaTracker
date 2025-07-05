import {
  users, universities, banks, branches, vendors, headOffice, students, invoices, commissionPayments,
  studentCommissions, ledgerEntries, exchangeRates, commissionLifecycle, commissionTiers,
  type User, type InsertUser,
  type University, type InsertUniversity,
  type Bank, type InsertBank,
  type Branch, type InsertBranch,
  type Vendor, type InsertVendor,
  type HeadOffice, type InsertHeadOffice,
  type Student, type InsertStudent,
  type Invoice, type InsertInvoice,
  type CommissionPayment, type InsertCommissionPayment,
  type StudentCommission, type InsertStudentCommission,
  type LedgerEntry, type InsertLedgerEntry,
  type ExchangeRate, type InsertExchangeRate,
  type CommissionLifecycle, type InsertCommissionLifecycle,
  type CommissionTier, type InsertCommissionTier
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, like, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUsers(): Promise<User[]>;
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: InsertUser): Promise<User | undefined>;
  deleteUser(id: number): Promise<void>;

  // Universities
  getUniversities(): Promise<University[]>;
  getUniversity(id: number): Promise<University | undefined>;
  createUniversity(university: InsertUniversity): Promise<University>;
  updateUniversity(id: number, university: InsertUniversity): Promise<University | undefined>;
  deleteUniversity(id: number): Promise<void>;

  // Banks
  getBanks(): Promise<Bank[]>;
  getBank(id: number): Promise<Bank | undefined>;
  createBank(bank: InsertBank): Promise<Bank>;
  updateBank(id: number, bank: InsertBank): Promise<Bank | undefined>;
  deleteBank(id: number): Promise<void>;

  // Branches
  getBranches(): Promise<Branch[]>;
  getBranch(id: number): Promise<Branch | undefined>;
  createBranch(branch: InsertBranch): Promise<Branch>;

  // Vendors
  getVendors(): Promise<Vendor[]>;
  getVendor(id: number): Promise<Vendor | undefined>;
  createVendor(vendor: InsertVendor): Promise<Vendor>;
  updateVendor(id: number, vendor: InsertVendor): Promise<Vendor | undefined>;
  deleteVendor(id: number): Promise<void>;

  // Head Office
  getHeadOffice(): Promise<HeadOffice[]>;
  createHeadOffice(headOffice: InsertHeadOffice): Promise<HeadOffice>;

  // Students
  getStudents(): Promise<Student[]>;
  getStudent(id: number): Promise<Student | undefined>;
  searchStudents(query: string): Promise<Student[]>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: number, student: InsertStudent): Promise<Student | undefined>;
  deleteStudent(id: number): Promise<void>;

  // Invoices
  getInvoices(): Promise<Invoice[]>;
  getInvoicesByUniversity(universityId: number): Promise<Invoice[]>;
  getInvoice(id: number): Promise<Invoice | undefined>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoiceStatus(id: number, status: string): Promise<Invoice>;

  // Commission Payments
  getCommissionPayments(): Promise<CommissionPayment[]>;
  getCommissionPayment(id: number): Promise<CommissionPayment | undefined>;
  createCommissionPayment(payment: InsertCommissionPayment): Promise<CommissionPayment>;

  // Student Commissions
  getStudentCommissions(paymentId: number): Promise<StudentCommission[]>;
  createStudentCommission(commission: InsertStudentCommission): Promise<StudentCommission>;

  // Exchange Rates
  getCurrentExchangeRate(fromCurrency?: string, toCurrency?: string): Promise<ExchangeRate | undefined>;
  getExchangeRates(): Promise<ExchangeRate[]>;
  createExchangeRate(rate: InsertExchangeRate): Promise<ExchangeRate>;

  // Ledger Entries
  createLedgerEntry(entry: InsertLedgerEntry): Promise<LedgerEntry>;
  getLedgerEntries(entityType?: string, entityId?: number): Promise<LedgerEntry[]>;

  // Commission Lifecycle
  getCommissionLifecycle(invoiceId?: number, paymentId?: number): Promise<CommissionLifecycle[]>;
  createCommissionLifecycle(lifecycle: InsertCommissionLifecycle): Promise<CommissionLifecycle>;
  updateCommissionLifecycleStatus(id: number, status: string, actualDate?: Date): Promise<CommissionLifecycle>;
  updateInvoiceStatus(id: number, status: string, paymentStatus?: string): Promise<Invoice>;
  updatePaymentStatus(id: number, status: string, distributionStatus?: string): Promise<CommissionPayment>;

  // Commission Tiers
  getCommissionTiers(universityId?: number): Promise<CommissionTier[]>;
  createCommissionTier(tier: InsertCommissionTier): Promise<CommissionTier>;
  updateCommissionTier(id: number, tier: InsertCommissionTier): Promise<CommissionTier | undefined>;
  deleteCommissionTier(id: number): Promise<void>;

  // Commission Calculations
  calculateCommission(universityId: number, studentCount: number, feePerStudent: number): Promise<{
    scenario: 'fixed' | 'volume_based' | 'tiered';
    totalCommission: number;
    branchAmount: number;
    headOfficeAmount: number;
    breakdown: any[];
  }>;

  // Dashboard Stats
  getDashboardStats(): Promise<{
    totalInvoices: number;
    commissionReceived: string;
    pendingPayments: string;
    activeStudents: number;
    unpaidInvoicesCount: number;
  }>;

  // System Reminders
  getSystemReminders(): Promise<{
    bankReceipts: any[];
    unpaidBranches: any[];
    overdueInvoices: any[];
    vendorConflicts: any[];
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUsers(): Promise<User[]> {
    return await db.select().from(users).where(eq(users.isActive, true));
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, insertUser: InsertUser): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(insertUser)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async deleteUser(id: number): Promise<void> {
    await db.update(users).set({ isActive: false }).where(eq(users.id, id));
  }

  async getUniversities(): Promise<University[]> {
    return await db.select().from(universities).where(eq(universities.isActive, true));
  }

  async getUniversity(id: number): Promise<University | undefined> {
    const [university] = await db.select().from(universities).where(eq(universities.id, id));
    return university || undefined;
  }

  async createUniversity(insertUniversity: InsertUniversity): Promise<University> {
    const [university] = await db.insert(universities).values(insertUniversity).returning();
    return university;
  }

  async updateUniversity(id: number, insertUniversity: InsertUniversity): Promise<University | undefined> {
    const [university] = await db
      .update(universities)
      .set(insertUniversity)
      .where(eq(universities.id, id))
      .returning();
    return university || undefined;
  }

  async deleteUniversity(id: number): Promise<void> {
    await db.update(universities).set({ isActive: false }).where(eq(universities.id, id));
  }

  async getBanks(): Promise<Bank[]> {
    return await db.select().from(banks).where(eq(banks.isActive, true));
  }

  async getBank(id: number): Promise<Bank | undefined> {
    const [bank] = await db.select().from(banks).where(eq(banks.id, id));
    return bank || undefined;
  }

  async createBank(insertBank: InsertBank): Promise<Bank> {
    const [bank] = await db.insert(banks).values(insertBank).returning();
    return bank;
  }

  async updateBank(id: number, insertBank: InsertBank): Promise<Bank | undefined> {
    const [bank] = await db
      .update(banks)
      .set(insertBank)
      .where(eq(banks.id, id))
      .returning();
    return bank || undefined;
  }

  async deleteBank(id: number): Promise<void> {
    await db.update(banks).set({ isActive: false }).where(eq(banks.id, id));
  }

  async getBranches(): Promise<Branch[]> {
    return await db.select().from(branches).where(eq(branches.isActive, true));
  }

  async getBranch(id: number): Promise<Branch | undefined> {
    const [branch] = await db.select().from(branches).where(eq(branches.id, id));
    return branch || undefined;
  }

  async createBranch(insertBranch: InsertBranch): Promise<Branch> {
    const [branch] = await db.insert(branches).values(insertBranch).returning();
    return branch;
  }

  async getVendors(): Promise<Vendor[]> {
    return await db.select().from(vendors).where(eq(vendors.isActive, true));
  }

  async getVendor(id: number): Promise<Vendor | undefined> {
    const [vendor] = await db.select().from(vendors).where(eq(vendors.id, id));
    return vendor || undefined;
  }

  async createVendor(insertVendor: InsertVendor): Promise<Vendor> {
    const [vendor] = await db.insert(vendors).values(insertVendor).returning();
    return vendor;
  }

  async updateVendor(id: number, insertVendor: InsertVendor): Promise<Vendor | undefined> {
    const [vendor] = await db
      .update(vendors)
      .set(insertVendor)
      .where(eq(vendors.id, id))
      .returning();
    return vendor || undefined;
  }

  async deleteVendor(id: number): Promise<void> {
    await db.update(vendors).set({ isActive: false }).where(eq(vendors.id, id));
  }

  async getHeadOffice(): Promise<HeadOffice[]> {
    return await db.select().from(headOffice);
  }

  async createHeadOffice(insertHeadOffice: InsertHeadOffice): Promise<HeadOffice> {
    const [office] = await db.insert(headOffice).values(insertHeadOffice).returning();
    return office;
  }

  async getStudents(): Promise<Student[]> {
    return await db.select().from(students).where(eq(students.isActive, true));
  }

  async getStudent(id: number): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.id, id));
    return student || undefined;
  }

  async searchStudents(query: string): Promise<Student[]> {
    return await db.select().from(students)
      .where(and(
        eq(students.isActive, true),
        like(students.name, `%${query}%`)
      ));
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    try {
      console.log("Creating student with input:", insertStudent);
      // Auto-generate Sr No. by counting existing students and adding 1
      const studentCount = await db.select({ count: sql<number>`count(*)` }).from(students);
      const srNo = `DC-${String(studentCount[0].count + 1).padStart(4, '0')}`;
      
      // Handle empty strings by converting them to null for numeric fields
      // Also handle field name mapping from client (camelCase variations)
      const cleanedData: any = {
        ...insertStudent,
        srNo: srNo,
        courseFee: (insertStudent.courseFee === '' || insertStudent.courseFee === undefined) ? null : insertStudent.courseFee,
        netFee: (insertStudent.netFee === '' || insertStudent.netFee === undefined) ? null : insertStudent.netFee,
        commissionPercentage: (insertStudent.commissionPercentage === '' || insertStudent.commissionPercentage === undefined) ? null : insertStudent.commissionPercentage,
        scholarshipAmount: (insertStudent.scholarshipAmount === '' || insertStudent.scholarshipAmount === undefined) ? null : insertStudent.scholarshipAmount,
        headOfficePercentage: (insertStudent.headOfficePercentage === '' || insertStudent.headOfficePercentage === undefined) ? null : insertStudent.headOfficePercentage,
        branchPercentage: (insertStudent.branchPercentage === '' || insertStudent.branchPercentage === undefined) ? null : insertStudent.branchPercentage
      };

      // Handle optional fields that might be missing or empty
      if (insertStudent.totalCommissionGBP !== undefined) {
        cleanedData.totalCommissionGBP = insertStudent.totalCommissionGBP === '' ? null : insertStudent.totalCommissionGBP;
      }
      if (insertStudent.commissionReceivedGBP !== undefined) {
        cleanedData.commissionReceivedGBP = insertStudent.commissionReceivedGBP === '' ? null : insertStudent.commissionReceivedGBP;
      }
      if (insertStudent.firstPaymentPoundRate !== undefined) {
        cleanedData.firstPaymentPoundRate = insertStudent.firstPaymentPoundRate === '' ? null : insertStudent.firstPaymentPoundRate;
      }
      if (insertStudent.firstPaymentCommissionPKR !== undefined) {
        cleanedData.firstPaymentCommissionPKR = insertStudent.firstPaymentCommissionPKR === '' ? null : insertStudent.firstPaymentCommissionPKR;
      }
      if (insertStudent.firstPaymentPending !== undefined) {
        cleanedData.firstPaymentPending = insertStudent.firstPaymentPending === '' ? null : insertStudent.firstPaymentPending;
      }
      if (insertStudent.secondPaymentReceivedGBP !== undefined) {
        cleanedData.secondPaymentReceivedGBP = insertStudent.secondPaymentReceivedGBP === '' ? null : insertStudent.secondPaymentReceivedGBP;
      }
      if (insertStudent.secondPaymentPoundRate !== undefined) {
        cleanedData.secondPaymentPoundRate = insertStudent.secondPaymentPoundRate === '' ? null : insertStudent.secondPaymentPoundRate;
      }
      if (insertStudent.secondPaymentCommissionPKR !== undefined) {
        cleanedData.secondPaymentCommissionPKR = insertStudent.secondPaymentCommissionPKR === '' ? null : insertStudent.secondPaymentCommissionPKR;
      }
      if (insertStudent.secondPaymentPending !== undefined) {
        cleanedData.secondPaymentPending = insertStudent.secondPaymentPending === '' ? null : insertStudent.secondPaymentPending;
      }
      if (insertStudent.thirdPaymentReceivedGBP !== undefined) {
        cleanedData.thirdPaymentReceivedGBP = insertStudent.thirdPaymentReceivedGBP === '' ? null : insertStudent.thirdPaymentReceivedGBP;
      }
      if (insertStudent.thirdPaymentPoundRate !== undefined) {
        cleanedData.thirdPaymentPoundRate = insertStudent.thirdPaymentPoundRate === '' ? null : insertStudent.thirdPaymentPoundRate;
      }
      if (insertStudent.thirdPaymentCommissionPKR !== undefined) {
        cleanedData.thirdPaymentCommissionPKR = insertStudent.thirdPaymentCommissionPKR === '' ? null : insertStudent.thirdPaymentCommissionPKR;
      }
      if (insertStudent.thirdPaymentPending !== undefined) {
        cleanedData.thirdPaymentPending = insertStudent.thirdPaymentPending === '' ? null : insertStudent.thirdPaymentPending;
      }
      
      console.log("Final student data for insert:", cleanedData);
      const [student] = await db.insert(students).values(cleanedData).returning();
      return student;
    } catch (error) {
      console.error("Error in createStudent:", error);
      throw error;
    }
  }

  async updateStudent(id: number, insertStudent: InsertStudent): Promise<Student | undefined> {
    // Handle empty strings by converting them to null for numeric fields
    const cleanedData = {
      ...insertStudent,
      courseFee: insertStudent.courseFee === '' ? null : insertStudent.courseFee,
      netFee: insertStudent.netFee === '' ? null : insertStudent.netFee,
      commissionPercentage: insertStudent.commissionPercentage === '' ? null : insertStudent.commissionPercentage,
      totalCommissionGBP: insertStudent.totalCommissionGBP === '' ? null : insertStudent.totalCommissionGBP,
      commissionReceivedGBP: insertStudent.commissionReceivedGBP === '' ? null : insertStudent.commissionReceivedGBP,
      firstPaymentPoundRate: insertStudent.firstPaymentPoundRate === '' ? null : insertStudent.firstPaymentPoundRate,
      firstPaymentCommissionPKR: insertStudent.firstPaymentCommissionPKR === '' ? null : insertStudent.firstPaymentCommissionPKR,
      firstPaymentPending: insertStudent.firstPaymentPending === '' ? null : insertStudent.firstPaymentPending,
      secondPaymentReceivedGBP: insertStudent.secondPaymentReceivedGBP === '' ? null : insertStudent.secondPaymentReceivedGBP,
      secondPaymentPoundRate: insertStudent.secondPaymentPoundRate === '' ? null : insertStudent.secondPaymentPoundRate,
      secondPaymentCommissionPKR: insertStudent.secondPaymentCommissionPKR === '' ? null : insertStudent.secondPaymentCommissionPKR,
      secondPaymentPending: insertStudent.secondPaymentPending === '' ? null : insertStudent.secondPaymentPending,
      thirdPaymentReceivedGBP: insertStudent.thirdPaymentReceivedGBP === '' ? null : insertStudent.thirdPaymentReceivedGBP,
      thirdPaymentPoundRate: insertStudent.thirdPaymentPoundRate === '' ? null : insertStudent.thirdPaymentPoundRate,
      thirdPaymentCommissionPKR: insertStudent.thirdPaymentCommissionPKR === '' ? null : insertStudent.thirdPaymentCommissionPKR,
      thirdPaymentPending: insertStudent.thirdPaymentPending === '' ? null : insertStudent.thirdPaymentPending,
      scholarshipAmount: insertStudent.scholarshipAmount === '' ? null : insertStudent.scholarshipAmount,
      headOfficePercentage: insertStudent.headOfficePercentage === '' ? null : insertStudent.headOfficePercentage,
      branchPercentage: insertStudent.branchPercentage === '' ? null : insertStudent.branchPercentage
    };

    const [student] = await db
      .update(students)
      .set(cleanedData)
      .where(eq(students.id, id))
      .returning();
    return student;
  }

  async deleteStudent(id: number): Promise<void> {
    await db
      .delete(students)
      .where(eq(students.id, id));
  }

  async getInvoices(): Promise<Invoice[]> {
    return await db.select().from(invoices).orderBy(desc(invoices.createdAt));
  }

  async getInvoicesByUniversity(universityId: number): Promise<Invoice[]> {
    return await db.select().from(invoices)
      .where(eq(invoices.universityId, universityId))
      .orderBy(desc(invoices.createdAt));
  }

  async getInvoice(id: number): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id));
    return invoice || undefined;
  }

  async createInvoice(insertInvoice: InsertInvoice): Promise<Invoice> {
    const [invoice] = await db.insert(invoices).values(insertInvoice).returning();
    return invoice;
  }

  async updateInvoiceStatus(id: number, status: string): Promise<Invoice> {
    const [invoice] = await db.update(invoices)
      .set({ status, updatedAt: new Date() })
      .where(eq(invoices.id, id))
      .returning();
    return invoice;
  }

  async getCommissionPayments(): Promise<CommissionPayment[]> {
    return await db.select().from(commissionPayments).orderBy(desc(commissionPayments.createdAt));
  }

  async getCommissionPayment(id: number): Promise<CommissionPayment | undefined> {
    const [payment] = await db.select().from(commissionPayments).where(eq(commissionPayments.id, id));
    return payment || undefined;
  }

  async createCommissionPayment(insertPayment: InsertCommissionPayment): Promise<CommissionPayment> {
    const [payment] = await db.insert(commissionPayments).values(insertPayment).returning();
    
    // Automatically create ledger entries for the payment
    await this.createPaymentLedgerEntries(payment);
    
    return payment;
  }

  // Create comprehensive ledger entries for commission payments
  private async createPaymentLedgerEntries(payment: CommissionPayment): Promise<void> {
    // Handle branch payments differently (no university involved)
    if (payment.universityId === null) {
      // For branch payments, create comprehensive ledger entries
      
      // 1. Head office debit entry (money going out)
      await this.createLedgerEntry({
        entityType: "head_office",
        entityId: 1, // Assuming head office has ID 1
        type: "debit",
        amountGBP: payment.totalAmountGBP.toString(),
        amountPKR: payment.totalAmountPKR.toString(),
        description: "Payment sent to branch",
        referenceType: "commission_payment",
        referenceId: payment.id,
      });

      // 2. Branch credit entry (money received by branch)
      // Extract branchId from payment object
      const branchId = payment.branchId;
      if (branchId) {
        await this.createLedgerEntry({
          entityType: "branch",
          entityId: branchId,
          type: "credit",
          amountGBP: payment.totalAmountGBP.toString(),
          amountPKR: payment.totalAmountPKR.toString(),
          description: "Payment received from head office",
          referenceType: "commission_payment",
          referenceId: payment.id,
        });
      }

      return;
    }

    // 1. Create university debit entry (money going out)
    await this.createLedgerEntry({
      entityType: "university",
      entityId: payment.universityId,
      type: "debit",
      amountGBP: payment.totalAmountGBP.toString(),
      amountPKR: payment.totalAmountPKR.toString(),
      description: "Commission payment made",
      referenceType: "commission_payment",
      referenceId: payment.id,
      branchId: null
    });

    // 2. Create bank credit entry (money coming in)
    await this.createLedgerEntry({
      entityType: "bank",
      entityId: payment.bankId,
      type: "credit",
      amountGBP: null,
      amountPKR: payment.totalAmountPKR.toString(),
      description: "Commission payment received",
      referenceType: "commission_payment",
      referenceId: payment.id,
      branchId: null
    });
  }

  async getStudentCommissions(paymentId: number): Promise<StudentCommission[]> {
    return await db.select().from(studentCommissions)
      .where(eq(studentCommissions.paymentId, paymentId));
  }

  async createStudentCommission(insertCommission: InsertStudentCommission): Promise<StudentCommission> {
    const [commission] = await db.insert(studentCommissions).values(insertCommission).returning();
    
    // Automatically create student ledger entry for commission received
    await this.createLedgerEntry({
      entityType: "student",
      entityId: commission.studentId,
      type: "credit",
      amountGBP: commission.amountGBP.toString(),
      amountPKR: commission.amountPKR.toString(),
      description: "Commission payment received",
      referenceType: "commission_payment",
      referenceId: commission.paymentId,
      branchId: null
    });
    
    return commission;
  }

  async createLedgerEntry(insertEntry: InsertLedgerEntry): Promise<LedgerEntry> {
    const [entry] = await db.insert(ledgerEntries).values(insertEntry).returning();
    return entry;
  }

  async getLedgerEntries(entityType?: string, entityId?: number): Promise<LedgerEntry[]> {
    let query = db.select().from(ledgerEntries);
    
    if (entityType && entityId) {
      query = query.where(and(
        eq(ledgerEntries.entityType, entityType),
        eq(ledgerEntries.entityId, entityId)
      ));
    } else if (entityType) {
      query = query.where(eq(ledgerEntries.entityType, entityType));
    }

    return await query.orderBy(desc(ledgerEntries.createdAt));
  }

  async getDashboardStats(): Promise<{
    totalInvoices: number;
    commissionReceived: string;
    pendingPayments: string;
    activeStudents: number;
    unpaidInvoicesCount: number;
  }> {
    const [totalInvoicesResult] = await db.select({ count: sql<number>`count(*)` }).from(invoices);
    const [commissionResult] = await db.select({ 
      total: sql<string>`sum(${commissionPayments.totalAmountGBP})` 
    }).from(commissionPayments);
    const [pendingResult] = await db.select({ 
      total: sql<string>`sum(${invoices.amountPKR})` 
    }).from(invoices).where(eq(invoices.status, 'pending'));
    const [studentsResult] = await db.select({ count: sql<number>`count(*)` })
      .from(students).where(eq(students.isActive, true));
    const [unpaidResult] = await db.select({ count: sql<number>`count(*)` })
      .from(invoices).where(eq(invoices.status, 'pending'));

    return {
      totalInvoices: totalInvoicesResult.count,
      commissionReceived: commissionResult.total || '0',
      pendingPayments: pendingResult.total || '0',
      activeStudents: studentsResult.count,
      unpaidInvoicesCount: unpaidResult.count,
    };
  }

  async getCurrentExchangeRate(fromCurrency = 'GBP', toCurrency = 'PKR'): Promise<ExchangeRate | undefined> {
    const [rate] = await db.select()
      .from(exchangeRates)
      .where(and(
        eq(exchangeRates.fromCurrency, fromCurrency),
        eq(exchangeRates.toCurrency, toCurrency),
        eq(exchangeRates.isActive, true)
      ))
      .orderBy(desc(exchangeRates.effectiveDate))
      .limit(1);
    
    return rate || undefined;
  }

  async getExchangeRates(): Promise<ExchangeRate[]> {
    return await db.select()
      .from(exchangeRates)
      .orderBy(desc(exchangeRates.createdAt));
  }

  async createExchangeRate(insertRate: InsertExchangeRate): Promise<ExchangeRate> {
    // Deactivate existing rates for the same currency pair
    await db.update(exchangeRates)
      .set({ isActive: false })
      .where(and(
        eq(exchangeRates.fromCurrency, insertRate.fromCurrency),
        eq(exchangeRates.toCurrency, insertRate.toCurrency)
      ));

    // Create new active rate
    const [rate] = await db.insert(exchangeRates)
      .values({ ...insertRate, isActive: true })
      .returning();
    
    return rate;
  }

  // Commission Lifecycle Management
  async getCommissionLifecycle(invoiceId?: number, paymentId?: number): Promise<CommissionLifecycle[]> {
    let query = db.select().from(commissionLifecycle).orderBy(desc(commissionLifecycle.createdAt));
    
    if (invoiceId) {
      query = query.where(eq(commissionLifecycle.invoiceId, invoiceId));
    } else if (paymentId) {
      query = query.where(eq(commissionLifecycle.paymentId, paymentId));
    }
    
    return await query;
  }

  async createCommissionLifecycle(insertLifecycle: InsertCommissionLifecycle): Promise<CommissionLifecycle> {
    const [lifecycle] = await db
      .insert(commissionLifecycle)
      .values(insertLifecycle)
      .returning();
    
    return lifecycle;
  }

  async updateCommissionLifecycleStatus(id: number, status: string, actualDate?: Date): Promise<CommissionLifecycle> {
    const updateData: any = { 
      status, 
      updatedAt: new Date()
    };
    
    if (actualDate) {
      updateData.actualDate = actualDate;
    }

    const [lifecycle] = await db
      .update(commissionLifecycle)
      .set(updateData)
      .where(eq(commissionLifecycle.id, id))
      .returning();
    
    return lifecycle;
  }

  async updateInvoiceStatus(id: number, status: string, paymentStatus?: string): Promise<Invoice> {
    const updateData: any = { 
      status,
      updatedAt: new Date()
    };
    
    if (paymentStatus) {
      updateData.paymentStatus = paymentStatus;
    }

    const [invoice] = await db
      .update(invoices)
      .set(updateData)
      .where(eq(invoices.id, id))
      .returning();
    
    return invoice;
  }

  async updatePaymentStatus(id: number, status: string, distributionStatus?: string): Promise<CommissionPayment> {
    const updateData: any = { 
      status,
      updatedAt: new Date()
    };
    
    if (distributionStatus) {
      updateData.distributionStatus = distributionStatus;
    }

    const [payment] = await db
      .update(commissionPayments)
      .set(updateData)
      .where(eq(commissionPayments.id, id))
      .returning();
    
    return payment;
  }

  async getSystemReminders(): Promise<{
    bankReceipts: any[];
    unpaidBranches: any[];
    overdueInvoices: any[];
    vendorConflicts: any[];
  }> {
    // Bank receipts - payments that need receipts/confirmations
    const paymentsNeedingReceipts = await db
      .select({
        id: commissionPayments.id,
        bankId: commissionPayments.bankId,
        totalAmountGBP: commissionPayments.totalAmountGBP,
        totalAmountPKR: commissionPayments.totalAmountPKR,
        paymentDate: commissionPayments.paymentDate,
        status: commissionPayments.status,
        universityId: commissionPayments.universityId,
        branchId: commissionPayments.branchId
      })
      .from(commissionPayments)
      .where(eq(commissionPayments.status, 'received'));

    const bankReceipts = paymentsNeedingReceipts.map((payment, index) => ({
      id: `bank_${payment.id}`,
      title: `Payment Receipt Required - ID #${payment.id}`,
      description: `Bank confirmation needed for payment processed on ${payment.paymentDate.toDateString()}`,
      priority: index % 2 === 0 ? 'high' : 'medium',
      amount: payment.totalAmountGBP ? `£${payment.totalAmountGBP}` : `₨${payment.totalAmountPKR}`,
      entity: payment.universityId ? 'University Payment' : payment.branchId ? 'Branch Payment' : 'Unknown',
      dueDate: new Date(payment.paymentDate.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }));

    // Unpaid branches - commission payments pending
    const unpaidBranchPayments = await db
      .select({
        id: commissionPayments.id,
        branchId: commissionPayments.branchId,
        totalAmountGBP: commissionPayments.totalAmountGBP,
        totalAmountPKR: commissionPayments.totalAmountPKR,
        paymentDate: commissionPayments.paymentDate,
        status: commissionPayments.status
      })
      .from(commissionPayments)
      .where(eq(commissionPayments.status, 'pending'));

    const unpaidBranches = unpaidBranchPayments.map((payment, index) => {
      const daysPending = Math.floor((Date.now() - payment.paymentDate.getTime()) / (1000 * 60 * 60 * 24));
      return {
        id: `branch_${payment.id}`,
        title: `Branch Payment Pending - ID #${payment.id}`,
        description: `Commission payment pending for ${daysPending} days`,
        priority: daysPending > 10 ? 'high' : 'medium',
        daysOverdue: daysPending,
        amount: payment.totalAmountGBP ? `£${payment.totalAmountGBP}` : `₨${payment.totalAmountPKR}`,
        entity: `Branch ID: ${payment.branchId}`
      };
    });

    // Overdue invoices
    const currentDate = new Date();
    const overdueInvoicesList = await db
      .select({
        id: invoices.id,
        invoiceNumber: invoices.invoiceNumber,
        universityId: invoices.universityId,
        amountGBP: invoices.amountGBP,
        amountPKR: invoices.amountPKR,
        dueDate: invoices.dueDate,
        status: invoices.status
      })
      .from(invoices)
      .where(eq(invoices.status, 'pending'));

    const overdueInvoices = overdueInvoicesList
      .filter(invoice => invoice.dueDate && invoice.dueDate < currentDate)
      .map((invoice, index) => {
        const daysOverdue = Math.floor((currentDate.getTime() - (invoice.dueDate?.getTime() || 0)) / (1000 * 60 * 60 * 24));
        return {
          id: `invoice_${invoice.id}`,
          title: `Overdue Invoice - ${invoice.invoiceNumber || `#${invoice.id}`}`,
          description: `Invoice overdue by ${daysOverdue} days`,
          priority: daysOverdue > 20 ? 'high' : 'medium',
          daysOverdue,
          amount: invoice.amountGBP ? `£${invoice.amountGBP}` : `₨${invoice.amountPKR}`,
          entity: `University ID: ${invoice.universityId}`,
          dueDate: invoice.dueDate?.toISOString().split('T')[0]
        };
      });

    // Vendor conflicts - universities assigned to multiple vendors
    const allVendors = await db.select().from(vendors);
    const vendorConflicts: any[] = [];

    // Check for duplicate university assignments
    const universityAssignments: { [key: string]: string[] } = {};
    
    allVendors.forEach(vendor => {
      if (vendor.universities && Array.isArray(vendor.universities)) {
        vendor.universities.forEach((universityId: any) => {
          const key = universityId.toString();
          if (!universityAssignments[key]) {
            universityAssignments[key] = [];
          }
          universityAssignments[key].push(vendor.name);
        });
      }
    });

    Object.entries(universityAssignments).forEach(([universityId, vendorNames], index) => {
      if (vendorNames.length > 1) {
        vendorConflicts.push({
          id: `conflict_${index}`,
          title: `Multiple Vendor Assignment Conflict`,
          description: `University ID ${universityId} assigned to ${vendorNames.join(', ')}`,
          priority: 'high',
          entity: `University ID: ${universityId}`,
          status: 'conflict'
        });
      }
    });

    return {
      bankReceipts: bankReceipts.slice(0, 10), // Limit to 10 items
      unpaidBranches: unpaidBranches.slice(0, 10),
      overdueInvoices: overdueInvoices.slice(0, 10),
      vendorConflicts: vendorConflicts.slice(0, 10)
    };
  }

  // Commission Tiers Management
  async getCommissionTiers(universityId?: number): Promise<CommissionTier[]> {
    let query = db.select().from(commissionTiers);
    
    if (universityId) {
      query = query.where(eq(commissionTiers.universityId, universityId));
    }
    
    return await query.orderBy(commissionTiers.minStudents);
  }

  async createCommissionTier(insertTier: InsertCommissionTier): Promise<CommissionTier> {
    const [tier] = await db
      .insert(commissionTiers)
      .values(insertTier)
      .returning();
    
    return tier;
  }

  async updateCommissionTier(id: number, insertTier: InsertCommissionTier): Promise<CommissionTier | undefined> {
    const [tier] = await db
      .update(commissionTiers)
      .set(insertTier)
      .where(eq(commissionTiers.id, id))
      .returning();
    
    return tier || undefined;
  }

  async deleteCommissionTier(id: number): Promise<void> {
    await db.delete(commissionTiers).where(eq(commissionTiers.id, id));
  }

  // Commission Calculation Logic
  async calculateCommission(universityId: number, studentCount: number, feePerStudent: number): Promise<{
    scenario: 'fixed' | 'volume_based' | 'tiered';
    totalCommission: number;
    branchAmount: number;
    headOfficeAmount: number;
    breakdown: any[];
  }> {
    // Get university commission structure
    const [university] = await db
      .select()
      .from(universities)
      .where(eq(universities.id, universityId));

    if (!university) {
      throw new Error('University not found');
    }

    const totalFeeAmount = studentCount * feePerStudent;
    
    // Scenario A: Fixed Commission (Default)
    if (university.commissionStructure === 'fixed' || !university.commissionStructure) {
      const commissionRate = parseFloat(university.baseRate || university.commissionRate || '10.00') / 100;
      const totalCommission = totalFeeAmount * commissionRate;
      
      const branchSplit = parseFloat(university.branchSplit || '75.00') / 100;
      const headOfficeSplit = parseFloat(university.headOfficeSplit || '25.00') / 100;
      
      const branchAmount = totalCommission * branchSplit;
      const headOfficeAmount = totalCommission * headOfficeSplit;

      return {
        scenario: 'fixed',
        totalCommission,
        branchAmount,
        headOfficeAmount,
        breakdown: [{
          description: `Fixed ${commissionRate * 100}% commission on ${studentCount} students`,
          students: studentCount,
          rate: commissionRate * 100,
          commission: totalCommission,
          branchShare: branchAmount,
          headOfficeShare: headOfficeAmount
        }]
      };
    }

    // Scenario B: Volume-Based Bonus Commission
    if (university.commissionStructure === 'volume_based') {
      const volumeThreshold = university.volumeThreshold || 10;
      const baseRate = parseFloat(university.baseRate || '10.00') / 100;
      const bonusRate = parseFloat(university.bonusRate || '5.00') / 100;
      
      if (studentCount > volumeThreshold) {
        // Apply bonus rate to all students
        const totalRate = baseRate + bonusRate;
        const totalCommission = totalFeeAmount * totalRate;
        
        // Base commission split normally
        const baseCommission = totalFeeAmount * baseRate;
        const branchSplit = parseFloat(university.branchSplit || '75.00') / 100;
        const branchAmount = baseCommission * branchSplit;
        
        // Head office gets base split + all bonus
        const bonusCommission = totalFeeAmount * bonusRate;
        const baseHeadOfficeAmount = baseCommission * (1 - branchSplit);
        const headOfficeAmount = baseHeadOfficeAmount + bonusCommission;

        return {
          scenario: 'volume_based',
          totalCommission,
          branchAmount,
          headOfficeAmount,
          breakdown: [
            {
              description: `Base ${baseRate * 100}% commission`,
              students: studentCount,
              rate: baseRate * 100,
              commission: baseCommission,
              branchShare: branchAmount,
              headOfficeShare: baseHeadOfficeAmount
            },
            {
              description: `Volume bonus ${bonusRate * 100}% (>${volumeThreshold} students)`,
              students: studentCount,
              rate: bonusRate * 100,
              commission: bonusCommission,
              branchShare: 0,
              headOfficeShare: bonusCommission
            }
          ]
        };
      } else {
        // Below threshold - use base rate only
        return this.calculateCommission(universityId, studentCount, feePerStudent);
      }
    }

    // Scenario C: Tiered Commission by Student Range
    if (university.commissionStructure === 'tiered') {
      const tiers = await this.getCommissionTiers(universityId);
      
      if (tiers.length === 0) {
        // Fallback to fixed if no tiers defined
        return this.calculateCommission(universityId, studentCount, feePerStudent);
      }

      let totalCommission = 0;
      let totalBranchAmount = 0;
      let totalHeadOfficeAmount = 0;
      const breakdown: any[] = [];

      let remainingStudents = studentCount;
      
      for (const tier of tiers) {
        if (remainingStudents <= 0) break;
        
        const tierMin = tier.minStudents;
        const tierMax = tier.maxStudents;
        const studentsInTier = Math.min(remainingStudents, tierMax - tierMin + 1);
        
        if (studentCount >= tierMin) {
          const tierCommissionRate = parseFloat(tier.commissionRate) / 100;
          const tierCommission = studentsInTier * feePerStudent * tierCommissionRate;
          
          const tierBranchSplit = parseFloat(tier.branchSplit) / 100;
          const tierHeadOfficeSplit = parseFloat(tier.headOfficeSplit) / 100;
          
          const tierBranchAmount = tierCommission * tierBranchSplit;
          const tierHeadOfficeAmount = tierCommission * tierHeadOfficeSplit;
          
          totalCommission += tierCommission;
          totalBranchAmount += tierBranchAmount;
          totalHeadOfficeAmount += tierHeadOfficeAmount;
          
          breakdown.push({
            description: `Tier ${tierMin}-${tierMax}: ${tierCommissionRate * 100}% rate`,
            students: studentsInTier,
            rate: tierCommissionRate * 100,
            commission: tierCommission,
            branchShare: tierBranchAmount,
            headOfficeShare: tierHeadOfficeAmount
          });
          
          remainingStudents -= studentsInTier;
        }
      }

      return {
        scenario: 'tiered',
        totalCommission,
        branchAmount: totalBranchAmount,
        headOfficeAmount: totalHeadOfficeAmount,
        breakdown
      };
    }

    // Default fallback to fixed commission
    return this.calculateCommission(universityId, studentCount, feePerStudent);
  }
}

export const storage = new DatabaseStorage();
