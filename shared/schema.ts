import { pgTable, text, serial, integer, boolean, timestamp, decimal, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { relations } from "drizzle-orm";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("user"), // admin, accounts, branch_staff, counselor
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const universities = pgTable("universities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  country: text("country"),
  city: text("city"),
  portal: text("portal"), // CRIZAC, ADVENTUS, DIRECT
  commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }).default("0.00"),
  commissionStructure: text("commission_structure").default("fixed"), // fixed, volume_based, tiered
  volumeThreshold: integer("volume_threshold").default(0), // For volume-based bonuses
  baseRate: decimal("base_rate", { precision: 5, scale: 2 }).default("0.00"), // Base commission rate
  bonusRate: decimal("bonus_rate", { precision: 5, scale: 2 }).default("0.00"), // Bonus rate for volume-based
  branchSplit: decimal("branch_split", { precision: 5, scale: 2 }).default("75.00"), // Branch percentage
  headOfficeSplit: decimal("head_office_split", { precision: 5, scale: 2 }).default("25.00"), // Head Office percentage
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const banks = pgTable("banks", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code"),
  branchId: integer("branch_id").references(() => branches.id),
  iban: text("iban"),
  remarks: text("remarks"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const branches = pgTable("branches", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  managerName: text("manager_name"),
  contactPhone: text("contact_phone"),
  contactEmail: text("contact_email"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const vendors = pgTable("vendors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // service_provider, consultant, contractor, etc.
  contactPerson: text("contact_person"),
  contactPhone: text("contact_phone"),
  contactEmail: text("contact_email"),
  address: text("address"),
  taxId: text("tax_id"),
  paymentTerms: text("payment_terms"),
  universities: text("universities").array(), // Array of university names
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const headOffice = pgTable("head_office", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().default("Dunya Consultants Head Office"),
  address: text("address").notNull(),
  phone: text("phone"),
  email: text("email"),
  taxId: text("tax_id"),
  registrationNumber: text("registration_number"),
  bankAccountDetails: text("bank_account_details"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  srNo: text("sr_no"),
  intake: text("intake"),
  name: text("name").notNull(),
  branch: text("branch"),
  portal: text("portal"),
  universityId: integer("university_id").references(() => universities.id),
  vendorId: integer("vendor_id").references(() => vendors.id),
  studentId: text("student_id"), // University-assigned student ID
  portalId: text("portal_id"),
  dcId: text("dc_id"),
  course: text("course"),
  courseFee: decimal("course_fee", { precision: 15, scale: 2 }),
  netFee: decimal("net_fee", { precision: 15, scale: 2 }),
  commissionPercentage: decimal("commission_percentage", { precision: 5, scale: 2 }),
  totalCommissionGBP: decimal("total_commission_gbp", { precision: 15, scale: 2 }),
  commissionReceivedGBP: decimal("commission_received_gbp", { precision: 15, scale: 2 }),
  firstPaymentPoundRate: decimal("first_payment_pound_rate", { precision: 10, scale: 4 }),
  firstPaymentCommissionPKR: decimal("first_payment_commission_pkr", { precision: 15, scale: 2 }),
  firstPaymentDate: timestamp("first_payment_date"),
  firstPaymentPending: decimal("first_payment_pending", { precision: 15, scale: 2 }),
  secondPaymentReceivedGBP: decimal("second_payment_received_gbp", { precision: 15, scale: 2 }),
  secondPaymentPoundRate: decimal("second_payment_pound_rate", { precision: 10, scale: 4 }),
  secondPaymentCommissionPKR: decimal("second_payment_commission_pkr", { precision: 15, scale: 2 }),
  secondPaymentDate: timestamp("second_payment_date"),
  secondPaymentPending: decimal("second_payment_pending", { precision: 15, scale: 2 }),
  thirdPaymentReceivedGBP: decimal("third_payment_received_gbp", { precision: 15, scale: 2 }),
  thirdPaymentPoundRate: decimal("third_payment_pound_rate", { precision: 10, scale: 4 }),
  thirdPaymentCommissionPKR: decimal("third_payment_commission_pkr", { precision: 15, scale: 2 }),
  thirdPaymentDate: timestamp("third_payment_date"),
  thirdPaymentPending: decimal("third_payment_pending", { precision: 15, scale: 2 }),
  email: text("email"),
  phone: text("phone"),
  passportNumber: text("passport_number"),
  counselorId: integer("counselor_id").references(() => users.id),
  scholarshipAmount: decimal("scholarship_amount", { precision: 15, scale: 2 }),
  headOfficePercentage: decimal("head_office_percentage", { precision: 5, scale: 2 }),
  branchPercentage: decimal("branch_percentage", { precision: 5, scale: 2 }),
  isActive: boolean("is_active").notNull().default(true),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  universityId: integer("university_id").notNull().references(() => universities.id),
  invoiceNumber: text("invoice_number"),
  amountGBP: decimal("amount_gbp", { precision: 15, scale: 2 }),
  amountPKR: decimal("amount_pkr", { precision: 15, scale: 2 }),
  invoiceDate: timestamp("invoice_date").notNull(),
  dueDate: timestamp("due_date"),
  status: text("status").notNull().default("pending"), // pending, partially_paid, paid, overdue, cancelled
  paymentStatus: text("payment_status").notNull().default("awaiting"), // awaiting, received, delayed, adjusted
  attachmentPath: text("attachment_path"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const commissionPayments = pgTable("commission_payments", {
  id: serial("id").primaryKey(),
  universityId: integer("university_id").references(() => universities.id),
  branchId: integer("branch_id").references(() => branches.id),
  bankId: integer("bank_id").notNull().references(() => banks.id),
  totalAmountPKR: decimal("total_amount_pkr", { precision: 15, scale: 2 }).notNull(),
  taxPercentage: decimal("tax_percentage", { precision: 5, scale: 2 }).notNull(),
  taxAmountPKR: decimal("tax_amount_pkr", { precision: 15, scale: 2 }).notNull(),
  netAmountPKR: decimal("net_amount_pkr", { precision: 15, scale: 2 }).notNull(),
  totalAmountGBP: decimal("total_amount_gbp", { precision: 15, scale: 2 }).notNull(),
  exchangeRate: decimal("exchange_rate", { precision: 10, scale: 4 }).notNull(),
  paymentDate: timestamp("payment_date").notNull(),
  status: text("status").notNull().default("pending"), // pending, partially_paid, paid, delayed, adjusted
  distributionStatus: text("distribution_status").notNull().default("not_distributed"), // not_distributed, partially_distributed, fully_distributed
  headOfficeAmount: decimal("head_office_amount", { precision: 15, scale: 2 }),
  branchAmount: decimal("branch_amount", { precision: 15, scale: 2 }),
  distributionDate: timestamp("distribution_date"),
  adjustmentAmount: decimal("adjustment_amount", { precision: 15, scale: 2 }),
  adjustmentReason: text("adjustment_reason"),
  adjustmentDate: timestamp("adjustment_date"),
  remarks: text("remarks"),
  receiptUrl: text("receipt_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const studentCommissions = pgTable("student_commissions", {
  id: serial("id").primaryKey(),
  paymentId: integer("payment_id").notNull().references(() => commissionPayments.id),
  studentId: integer("student_id").notNull().references(() => students.id),
  amountGBP: decimal("amount_gbp", { precision: 15, scale: 2 }).notNull(),
  amountPKR: decimal("amount_pkr", { precision: 15, scale: 2 }).notNull(),
  intake: text("intake"),
});

export const exchangeRates = pgTable("exchange_rates", {
  id: serial("id").primaryKey(),
  fromCurrency: text("from_currency").notNull().default("GBP"),
  toCurrency: text("to_currency").notNull().default("PKR"),
  rate: decimal("rate", { precision: 10, scale: 4 }).notNull(),
  effectiveDate: timestamp("effective_date").defaultNow().notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdBy: integer("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const ledgerEntries = pgTable("ledger_entries", {
  id: serial("id").primaryKey(),
  entityType: text("entity_type").notNull(), // student, university, bank, head_office, branch, vendor
  entityId: integer("entity_id").notNull(),
  type: text("type").notNull(), // debit, credit
  amountGBP: decimal("amount_gbp", { precision: 15, scale: 2 }),
  amountPKR: decimal("amount_pkr", { precision: 15, scale: 2 }),
  exchangeRate: decimal("exchange_rate", { precision: 10, scale: 4 }),
  description: text("description").notNull(),
  referenceType: text("reference_type"), // invoice, commission_payment, expense, transfer
  referenceId: integer("reference_id"),
  branchId: integer("branch_id").references(() => branches.id), // Track which branch the transaction belongs to
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const commissionLifecycle = pgTable("commission_lifecycle", {
  id: serial("id").primaryKey(),
  invoiceId: integer("invoice_id").references(() => invoices.id),
  paymentId: integer("payment_id").references(() => commissionPayments.id),
  stage: text("stage").notNull(), // invoice_sent, payment_expected, payment_received, payment_distributed, final_adjustment
  status: text("status").notNull(), // pending, in_progress, completed, delayed, adjusted
  expectedDate: timestamp("expected_date"),
  actualDate: timestamp("actual_date"),
  assignedTo: integer("assigned_to").references(() => users.id),
  notes: text("notes"),
  metadata: jsonb("metadata"), // Additional stage-specific data
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const commissionTiers = pgTable("commission_tiers", {
  id: serial("id").primaryKey(),
  universityId: integer("university_id").references(() => universities.id),
  minStudents: integer("min_students").notNull(),
  maxStudents: integer("max_students").notNull(),
  commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }).notNull(),
  branchSplit: decimal("branch_split", { precision: 5, scale: 2 }).default("75.00"),
  headOfficeSplit: decimal("head_office_split", { precision: 5, scale: 2 }).default("25.00"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  students: many(students),
}));

export const universitiesRelations = relations(universities, ({ many }) => ({
  invoices: many(invoices),
  commissionPayments: many(commissionPayments),
  students: many(students),
  commissionTiers: many(commissionTiers),
}));

export const banksRelations = relations(banks, ({ one, many }) => ({
  branch: one(branches, {
    fields: [banks.branchId],
    references: [branches.id],
  }),
  commissionPayments: many(commissionPayments),
}));

export const branchesRelations = relations(branches, ({ many }) => ({
  banks: many(banks),
  ledgerEntries: many(ledgerEntries),
}));

export const vendorsRelations = relations(vendors, ({ many }) => ({
  // Can add vendor transactions here later
}));

export const headOfficeRelations = relations(headOffice, ({ many }) => ({
  // Can add head office transactions here later
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  university: one(universities, {
    fields: [students.universityId],
    references: [universities.id],
  }),
  vendor: one(vendors, {
    fields: [students.vendorId],
    references: [vendors.id],
  }),
  counselor: one(users, {
    fields: [students.counselorId],
    references: [users.id],
  }),
  commissions: many(studentCommissions),
}));

export const invoicesRelations = relations(invoices, ({ one }) => ({
  university: one(universities, {
    fields: [invoices.universityId],
    references: [universities.id],
  }),
}));

export const commissionPaymentsRelations = relations(commissionPayments, ({ one, many }) => ({
  university: one(universities, {
    fields: [commissionPayments.universityId],
    references: [universities.id],
  }),
  bank: one(banks, {
    fields: [commissionPayments.bankId],
    references: [banks.id],
  }),
  studentCommissions: many(studentCommissions),
}));

export const studentCommissionsRelations = relations(studentCommissions, ({ one }) => ({
  payment: one(commissionPayments, {
    fields: [studentCommissions.paymentId],
    references: [commissionPayments.id],
  }),
  student: one(students, {
    fields: [studentCommissions.studentId],
    references: [students.id],
  }),
}));

export const exchangeRatesRelations = relations(exchangeRates, ({ one }) => ({
  createdByUser: one(users, {
    fields: [exchangeRates.createdBy],
    references: [users.id],
  }),
}));

export const ledgerEntriesRelations = relations(ledgerEntries, ({ one }) => ({
  branch: one(branches, {
    fields: [ledgerEntries.branchId],
    references: [branches.id],
  }),
}));

export const commissionLifecycleRelations = relations(commissionLifecycle, ({ one }) => ({
  invoice: one(invoices, {
    fields: [commissionLifecycle.invoiceId],
    references: [invoices.id],
  }),
  payment: one(commissionPayments, {
    fields: [commissionLifecycle.paymentId],
    references: [commissionPayments.id],
  }),
  assignedUser: one(users, {
    fields: [commissionLifecycle.assignedTo],
    references: [users.id],
  }),
}));

export const commissionTiersRelations = relations(commissionTiers, ({ one }) => ({
  university: one(universities, {
    fields: [commissionTiers.universityId],
    references: [universities.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertUniversitySchema = createInsertSchema(universities).omit({
  id: true,
  createdAt: true,
});

export const insertBankSchema = createInsertSchema(banks).omit({
  id: true,
  createdAt: true,
});

export const insertBranchSchema = createInsertSchema(branches).omit({
  id: true,
  createdAt: true,
});

export const insertVendorSchema = createInsertSchema(vendors).omit({
  id: true,
  createdAt: true,
});

export const insertHeadOfficeSchema = createInsertSchema(headOffice).omit({
  id: true,
  createdAt: true,
});

export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
  createdAt: true,
}).extend({
  universityId: z.union([z.number(), z.string().transform(val => parseInt(val))]).optional(),
  courseFee: z.union([z.string(), z.null()]).optional(),
  netFee: z.union([z.string(), z.null()]).optional(),
  commissionPercentage: z.union([z.string(), z.null()]).optional(),
  scholarshipAmount: z.union([z.string(), z.null()]).optional(),
  headOfficePercentage: z.union([z.string(), z.null()]).optional(),
  branchPercentage: z.union([z.string(), z.null()]).optional()
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  invoiceDate: z.string().transform((str) => new Date(str)),
});

export const insertCommissionPaymentSchema = createInsertSchema(commissionPayments).omit({
  id: true,
  createdAt: true,
}).extend({
  paymentDate: z.coerce.date(),
});

export const insertStudentCommissionSchema = createInsertSchema(studentCommissions).omit({
  id: true,
}).extend({
  paymentId: z.number().optional(),
});

export const insertExchangeRateSchema = createInsertSchema(exchangeRates).omit({
  id: true,
  createdAt: true,
}).extend({
  effectiveDate: z.coerce.date(),
});

export const insertLedgerEntrySchema = createInsertSchema(ledgerEntries).omit({
  id: true,
  createdAt: true,
});

export const insertCommissionLifecycleSchema = createInsertSchema(commissionLifecycle).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  expectedDate: z.coerce.date().optional(),
  actualDate: z.coerce.date().optional(),
});

export const insertCommissionTierSchema = createInsertSchema(commissionTiers).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type University = typeof universities.$inferSelect;
export type InsertUniversity = z.infer<typeof insertUniversitySchema>;

export type Bank = typeof banks.$inferSelect;
export type InsertBank = z.infer<typeof insertBankSchema>;

export type Branch = typeof branches.$inferSelect;
export type InsertBranch = z.infer<typeof insertBranchSchema>;

export type Vendor = typeof vendors.$inferSelect;
export type InsertVendor = z.infer<typeof insertVendorSchema>;

export type HeadOffice = typeof headOffice.$inferSelect;
export type InsertHeadOffice = z.infer<typeof insertHeadOfficeSchema>;

export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;

export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;

export type CommissionPayment = typeof commissionPayments.$inferSelect;
export type InsertCommissionPayment = z.infer<typeof insertCommissionPaymentSchema>;

export type StudentCommission = typeof studentCommissions.$inferSelect;
export type InsertStudentCommission = z.infer<typeof insertStudentCommissionSchema>;

export type ExchangeRate = typeof exchangeRates.$inferSelect;
export type InsertExchangeRate = z.infer<typeof insertExchangeRateSchema>;

export type LedgerEntry = typeof ledgerEntries.$inferSelect;
export type InsertLedgerEntry = z.infer<typeof insertLedgerEntrySchema>;

export type CommissionLifecycle = typeof commissionLifecycle.$inferSelect;
export type InsertCommissionLifecycle = z.infer<typeof insertCommissionLifecycleSchema>;

export type CommissionTier = typeof commissionTiers.$inferSelect;
export type InsertCommissionTier = z.infer<typeof insertCommissionTierSchema>;
