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
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const banks = pgTable("banks", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  passportNumber: text("passport_number"),
  intake: text("intake"),
  universityId: integer("university_id").references(() => universities.id),
  counselorId: integer("counselor_id").references(() => users.id),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  universityId: integer("university_id").notNull().references(() => universities.id),
  invoiceNumber: text("invoice_number"),
  amountGBP: decimal("amount_gbp", { precision: 15, scale: 2 }),
  amountPKR: decimal("amount_pkr", { precision: 15, scale: 2 }),
  invoiceDate: timestamp("invoice_date").notNull(),
  status: text("status").notNull().default("pending"), // pending, partially_paid, paid
  attachmentPath: text("attachment_path"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const commissionPayments = pgTable("commission_payments", {
  id: serial("id").primaryKey(),
  universityId: integer("university_id").notNull().references(() => universities.id),
  bankId: integer("bank_id").notNull().references(() => banks.id),
  totalAmountPKR: decimal("total_amount_pkr", { precision: 15, scale: 2 }).notNull(),
  taxPercentage: decimal("tax_percentage", { precision: 5, scale: 2 }).notNull(),
  taxAmountPKR: decimal("tax_amount_pkr", { precision: 15, scale: 2 }).notNull(),
  netAmountPKR: decimal("net_amount_pkr", { precision: 15, scale: 2 }).notNull(),
  totalAmountGBP: decimal("total_amount_gbp", { precision: 15, scale: 2 }).notNull(),
  exchangeRate: decimal("exchange_rate", { precision: 10, scale: 4 }).notNull(),
  paymentDate: timestamp("payment_date").notNull(),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const studentCommissions = pgTable("student_commissions", {
  id: serial("id").primaryKey(),
  paymentId: integer("payment_id").notNull().references(() => commissionPayments.id),
  studentId: integer("student_id").notNull().references(() => students.id),
  amountGBP: decimal("amount_gbp", { precision: 15, scale: 2 }).notNull(),
  amountPKR: decimal("amount_pkr", { precision: 15, scale: 2 }).notNull(),
  intake: text("intake"),
});

export const ledgerEntries = pgTable("ledger_entries", {
  id: serial("id").primaryKey(),
  entityType: text("entity_type").notNull(), // student, university, bank, head_office, branch
  entityId: integer("entity_id").notNull(),
  type: text("type").notNull(), // debit, credit
  amountGBP: decimal("amount_gbp", { precision: 15, scale: 2 }),
  amountPKR: decimal("amount_pkr", { precision: 15, scale: 2 }),
  description: text("description").notNull(),
  referenceType: text("reference_type"), // invoice, commission_payment
  referenceId: integer("reference_id"),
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
}));

export const banksRelations = relations(banks, ({ many }) => ({
  commissionPayments: many(commissionPayments),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  university: one(universities, {
    fields: [students.universityId],
    references: [universities.id],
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

export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
  createdAt: true,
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

export const insertLedgerEntrySchema = createInsertSchema(ledgerEntries).omit({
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

export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;

export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;

export type CommissionPayment = typeof commissionPayments.$inferSelect;
export type InsertCommissionPayment = z.infer<typeof insertCommissionPaymentSchema>;

export type StudentCommission = typeof studentCommissions.$inferSelect;
export type InsertStudentCommission = z.infer<typeof insertStudentCommissionSchema>;

export type LedgerEntry = typeof ledgerEntries.$inferSelect;
export type InsertLedgerEntry = z.infer<typeof insertLedgerEntrySchema>;
