import { DEFAULT_HOLIDAYS, parseISODate, toIndiaDate, type Holiday, type ISODate } from "./dates";
import { formatPaise } from "./format";
import type { BillKind, EventType } from "./types";

// Turns whatever the caller passed into clean values. Nothing here throws:
// bad values become safe defaults or are skipped, each with a plain-English warning.

export const DEFAULT_EMERGENCY_BUFFER = 200000; // ₹2,000 in paise

export interface CleanBill {
  id: string;
  name: string;
  amount: number;
  dueDay: number;
  frequency: "monthly" | "yearly";
  dueMonth: number | null;
  priority: number;
  isVariable: boolean;
  kind?: BillKind;
  setAsideSoFar: number;
}

export interface CleanIncome {
  id: string;
  name: string;
  amount: number;
  expectedDay: number;
  frequency: "monthly" | "yearly" | "oneoff";
  isReliable: boolean;
}

export interface CleanGoal {
  id: string;
  name: string;
  /** Set (more than 0) for a monthly saving goal; null for a target goal. */
  monthlyAmount: number | null;
  /** 0 for a monthly saving goal. */
  targetAmount: number;
  savedAmount: number;
  /** null for a monthly saving goal. */
  deadline: ISODate | null;
  /** The user's goal order, 1 is the top; null when unset or not valid. */
  priority: number | null;
}

export interface CleanEvent {
  type: EventType;
  amount: number;
  note: string;
  date: ISODate;
  /** Milliseconds since epoch, when known. */
  createdAt: number | null;
  order: number;
}

export interface CleanInput {
  profile: {
    salaryAmount: number;
    payDay: number;
    currentBalance: number;
    /** India date of the balance, plus the exact moment when known. */
    balanceAsOf: { date: ISODate; at: number | null } | null;
    unpaidLeaveDays: number;
    nextSalaryDate: ISODate | null;
    lateSalaryKeepGoals: boolean;
    /** Yes to putting less into a goal, one entry per goal and cycle (amounts for the same pair added). */
    goalCuts: { goalId: string; amount: number; cycleStart: ISODate }[];
    /** Monthly goals paused for one cycle, one entry per goal and cycle. split null: all to spending money. */
    goalPauses: { goalId: string; cycleStart: ISODate; split: { spending: number; goals: { goalId: string; amount: number }[] } | null }[];
  };
  bills: CleanBill[];
  incomes: CleanIncome[];
  goals: CleanGoal[];
  events: CleanEvent[];
  settings: { emergencyBuffer: number; holidays: Holiday[] };
  warnings: string[];
  /** Problems with the next-salary fields; shown with the next salary plan only. */
  nextSalaryWarnings: string[];
}

const BILL_KINDS: readonly string[] = ["rent", "emi", "bill", "card", "yearly", "living"];
const EVENT_TYPES: readonly string[] = ["salary_received", "card_spend", "expense", "income_received", "bill_paid"];

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null;

/** A whole, non-negative number of paise, or null (with a warning) if unusable. Fractions are rounded. */
function money(value: unknown, label: string, warnings: string[]): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    warnings.push(`${label} is not a valid amount.`);
    return null;
  }
  if (value < 0) {
    warnings.push(`${label} can't be negative (got ${formatPaise(value)}).`);
    return null;
  }
  if (!Number.isInteger(value)) {
    const rounded = Math.round(value);
    warnings.push(`${label} was rounded to ${formatPaise(rounded)}; amounts are whole paise.`);
    return rounded;
  }
  return value;
}

/** A day of the month 1-31. Out-of-range numbers are pulled into range; non-numbers use `fallback`. */
function dayOfMonth(value: unknown, label: string, fallback: number, warnings: string[]): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    warnings.push(`${label} must be a day between 1 and 31. Using ${fallback}.`);
    return fallback;
  }
  const day = Math.min(31, Math.max(1, Math.round(value)));
  if (day !== value) warnings.push(`${label} must be a day between 1 and 31. Using ${day}.`);
  return day;
}

function text(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function list(value: unknown, label: string, warnings: string[]): unknown[] {
  if (value === undefined || value === null) return [];
  if (Array.isArray(value)) return value;
  warnings.push(`${label} should be a list; it was ignored.`);
  return [];
}

function date(value: unknown): ISODate | null {
  return typeof value === "string" || value instanceof Date ? toIndiaDate(value) : null;
}

/** Exact moment of a Date or date-time string; null for a plain "YYYY-MM-DD" or anything unreadable. */
function instant(value: unknown): number | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.getTime();
  if (typeof value !== "string" || /^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const ms = Date.parse(value);
  return Number.isNaN(ms) ? null : ms;
}

export function cleanInput(raw: unknown): CleanInput {
  const warnings: string[] = [];
  const input: Obj = isObj(raw) ? raw : {};
  const p: Obj = isObj(input.profile) ? input.profile : {};
  if (!isObj(input.profile)) warnings.push("No profile was given, so salary and balance are treated as ₹0.");

  const salaryAmount = money(p.salaryAmount, "Your salary", warnings) ?? 0;
  if (salaryAmount === 0) {
    warnings.push("Your salary is ₹0, so only your balance and money you've received are counted.");
  }
  const payDay = dayOfMonth(p.payDay, "Your pay day", 1, warnings);
  const currentBalance = money(p.currentBalance, "Your current balance", warnings) ?? 0;
  let balanceAsOf: CleanInput["profile"]["balanceAsOf"] = null;
  if (p.balanceAsOf !== undefined && p.balanceAsOf !== null) {
    const d = date(p.balanceAsOf);
    if (d) balanceAsOf = { date: d, at: instant(p.balanceAsOf) };
    else warnings.push("The date of your balance isn't valid, so it is treated as money from before this salary.");
  }
  const nextSalaryWarnings: string[] = [];
  let unpaidLeaveDays = 0;
  if (p.unpaidLeaveDays !== undefined && p.unpaidLeaveDays !== null) {
    const d = p.unpaidLeaveDays;
    if (typeof d !== "number" || !Number.isFinite(d) || d < 0) {
      nextSalaryWarnings.push("Unpaid leave days must be a number from 0 to 31, so none were counted.");
    } else {
      unpaidLeaveDays = Math.min(31, Math.round(d));
      if (unpaidLeaveDays !== d) nextSalaryWarnings.push(`Unpaid leave days must be a whole number from 0 to 31. Using ${unpaidLeaveDays}.`);
    }
  }
  let nextSalaryDate: ISODate | null = null;
  if (p.nextSalaryDate !== undefined && p.nextSalaryDate !== null) {
    nextSalaryDate = date(p.nextSalaryDate);
    if (!nextSalaryDate) nextSalaryWarnings.push("The date your next salary arrives isn't valid, so the normal pay date is used.");
  }
  // Anything but true means the default: the late-salary hold may take goal money.
  const lateSalaryKeepGoals = p.lateSalaryKeepGoals === true;

  const bills: CleanBill[] = [];
  list(input.bills, "Bills", warnings).forEach((b, i) => {
    if (!isObj(b)) return warnings.push(`Bill ${i + 1} was not readable and was skipped.`);
    const name = text(b.name, `Bill ${i + 1}`);
    const amount = money(b.amount, `The amount for "${name}"`, warnings);
    if (amount === null) return warnings.push(`"${name}" was skipped.`);
    const frequency = b.frequency === "yearly" ? "yearly" : "monthly";
    if (b.frequency !== "monthly" && b.frequency !== "yearly") {
      warnings.push(`"${name}" has no valid frequency, so it is treated as monthly.`);
    }
    let dueMonth: number | null = null;
    if (frequency === "yearly") {
      const m = b.dueMonth;
      if (typeof m !== "number" || !Number.isInteger(m) || m < 1 || m > 12) {
        return warnings.push(`"${name}" is yearly but has no valid due month (1-12), so it was skipped.`);
      }
      dueMonth = m;
    }
    const setAside = b.setAsideSoFar === undefined ? 0 : money(b.setAsideSoFar, `Money set aside for "${name}"`, warnings) ?? 0;
    bills.push({
      id: text(b.id, `bill-${i + 1}`),
      name,
      amount,
      dueDay: dayOfMonth(b.dueDay, `The due day for "${name}"`, 1, warnings),
      frequency,
      dueMonth,
      priority: typeof b.priority === "number" && Number.isFinite(b.priority) ? b.priority : 99,
      isVariable: b.isVariable === true,
      kind: typeof b.kind === "string" && BILL_KINDS.includes(b.kind) ? (b.kind as BillKind) : undefined,
      setAsideSoFar: setAside,
    });
  });
  if (bills.length === 0) warnings.push("You haven't added any bills yet.");

  const incomes: CleanIncome[] = [];
  list(input.incomes, "Incomes", warnings).forEach((x, i) => {
    if (!isObj(x)) return warnings.push(`Income ${i + 1} was not readable and was skipped.`);
    const name = text(x.name, `Income ${i + 1}`);
    const amount = money(x.amount, `The amount for "${name}"`, warnings);
    if (amount === null) return warnings.push(`"${name}" was skipped.`);
    const frequency = x.frequency === "monthly" || x.frequency === "yearly" ? x.frequency : "oneoff";
    incomes.push({
      id: text(x.id, `income-${i + 1}`),
      name,
      amount,
      expectedDay: dayOfMonth(x.expectedDay, `The expected day for "${name}"`, 1, warnings),
      frequency,
      // Unknown means not reliable: never count money that might not come.
      isReliable: x.isReliable === true,
    });
  });

  const goals: CleanGoal[] = [];
  list(input.goals, "Goals", warnings).forEach((g, i) => {
    if (!isObj(g)) return warnings.push(`Goal ${i + 1} was not readable and was skipped.`);
    const name = text(g.name, `Goal ${i + 1}`);
    // Unset (missing or null) is no warning; anything but a whole number 1 or more is ignored with one.
    let priority: number | null = null;
    if (g.priority !== undefined && g.priority !== null) {
      if (typeof g.priority === "number" && Number.isInteger(g.priority) && g.priority >= 1) priority = g.priority;
      else warnings.push(`The order for "${name}" was not a whole number from 1 up, so it was ignored.`);
    }
    if (g.monthlyAmount !== undefined && g.monthlyAmount !== null) {
      // Monthly saving goal: no target and no deadline needed; if given they are ignored.
      const monthlyAmount = money(g.monthlyAmount, `The monthly amount for "${name}"`, warnings);
      if (monthlyAmount === 0) warnings.push(`The monthly amount for "${name}" must be more than ₹0.`);
      if (monthlyAmount === null || monthlyAmount === 0) return warnings.push(`"${name}" was skipped.`);
      return goals.push({
        id: text(g.id, `goal-${i + 1}`),
        name,
        monthlyAmount,
        targetAmount: 0,
        savedAmount: money(g.savedAmount, `The saved amount for "${name}"`, warnings) ?? 0,
        deadline: null,
        priority,
      });
    }
    const targetAmount = money(g.targetAmount, `The target for "${name}"`, warnings);
    const deadline = date(g.deadline);
    if (targetAmount === null) return warnings.push(`"${name}" was skipped.`);
    if (!deadline) return warnings.push(`"${name}" has no valid deadline, so it was skipped.`);
    goals.push({
      id: text(g.id, `goal-${i + 1}`),
      name,
      monthlyAmount: null,
      targetAmount,
      savedAmount: money(g.savedAmount, `The saved amount for "${name}"`, warnings) ?? 0,
      deadline,
      priority,
    });
  });

  const events: CleanEvent[] = [];
  list(input.events, "Events", warnings).forEach((e, i) => {
    if (!isObj(e)) return warnings.push(`Entry ${i + 1} in your log was not readable and was skipped.`);
    if (typeof e.type !== "string" || !EVENT_TYPES.includes(e.type)) {
      return warnings.push(`Entry ${i + 1} in your log has an unknown type and was skipped.`);
    }
    const amount = money(e.amount, `Entry ${i + 1} in your log`, warnings);
    const d = date(e.date);
    if (amount === null) return warnings.push(`Entry ${i + 1} in your log was skipped.`);
    if (!d) return warnings.push(`Entry ${i + 1} in your log has no valid date and was skipped.`);
    events.push({
      type: e.type as EventType,
      amount,
      note: typeof e.note === "string" ? e.note.trim() : "",
      date: d,
      createdAt: instant(e.createdAt),
      order: i,
    });
  });

  // After goals, so each Yes can be checked against a real goal.
  const goalCuts: CleanInput["profile"]["goalCuts"] = [];
  list(p.goalCuts, "Your choices to put less into goals", warnings).forEach((c, i) => {
    const goal = isObj(c) ? goals.find((g) => g.id === c.goalId) : undefined;
    if (!isObj(c) || !goal) {
      return warnings.push(`Choice ${i + 1} to put less into a goal was skipped because that goal wasn't found.`);
    }
    const amount = c.amount;
    if (typeof amount !== "number" || !Number.isInteger(amount) || amount <= 0) {
      return warnings.push(`Your choice to put less into ${goal.name} was skipped because the amount isn't valid.`);
    }
    const cycleStart = date(c.cycleStart);
    if (!cycleStart) {
      return warnings.push(`Your choice to put less into ${goal.name} was skipped because its month isn't a valid date.`);
    }
    const same = goalCuts.find((x) => x.goalId === goal.id && x.cycleStart === cycleStart);
    if (same) same.amount += amount;
    else goalCuts.push({ goalId: goal.id, amount, cycleStart });
  });

  // Pause a monthly goal for one cycle. Same goal and cycle twice: the first is kept (with its split), no warning.
  // A bad split keeps the pause and drops the split. Same goal twice in one split: amounts added.
  const isPaise = (n: unknown, min: number): n is number => typeof n === "number" && Number.isInteger(n) && n >= min;
  const cleanSplit = (raw: unknown, pausedId: string): CleanInput["profile"]["goalPauses"][number]["split"] | false => {
    if (raw === undefined || raw === null) return null;
    if (!isObj(raw) || !isPaise(raw.spending, 0)) return false;
    const entries = raw.goals === undefined || raw.goals === null ? [] : raw.goals;
    if (!Array.isArray(entries)) return false;
    const out: { goalId: string; amount: number }[] = [];
    for (const e of entries as unknown[]) {
      if (!isObj(e) || e.goalId === pausedId || !goals.some((g) => g.id === e.goalId) || !isPaise(e.amount, 1)) return false;
      const same = out.find((o) => o.goalId === e.goalId);
      if (same) same.amount += e.amount;
      else out.push({ goalId: e.goalId as string, amount: e.amount });
    }
    return { spending: raw.spending, goals: out };
  };
  const goalPauses: CleanInput["profile"]["goalPauses"] = [];
  list(p.goalPauses, "Your goal pauses", warnings).forEach((x, i) => {
    const goal = isObj(x) ? goals.find((g) => g.id === x.goalId) : undefined;
    if (!isObj(x) || !goal) return warnings.push(`Pause ${i + 1} was skipped because that goal wasn't found.`);
    if (goal.monthlyAmount === null) {
      return warnings.push(`Pause for ${goal.name} was skipped because only a monthly saving goal can be paused.`);
    }
    const cycleStart = date(x.cycleStart);
    if (!cycleStart) return warnings.push(`Pause for ${goal.name} was skipped because its month isn't a valid date.`);
    if (goalPauses.some((y) => y.goalId === goal.id && y.cycleStart === cycleStart)) return;
    let split = cleanSplit(x.split, goal.id);
    if (split === false) {
      warnings.push(`Your split for ${goal.name} was skipped, so its money stays in spending money.`);
      split = null;
    }
    goalPauses.push({ goalId: goal.id, cycleStart, split });
  });

  const s: Obj = isObj(input.settings) ? input.settings : {};
  const emergencyBuffer =
    s.emergencyBuffer === undefined ? DEFAULT_EMERGENCY_BUFFER : money(s.emergencyBuffer, "Emergency money", warnings) ?? DEFAULT_EMERGENCY_BUFFER;
  const holidays = Array.isArray(s.holidays)
    ? (s.holidays as unknown[]).filter(
        (h): h is Holiday =>
          (typeof h === "string" && parseISODate(h) !== null) ||
          (isObj(h) && typeof h.month === "number" && typeof h.day === "number"),
      )
    : DEFAULT_HOLIDAYS;

  return {
    profile: { salaryAmount, payDay, currentBalance, balanceAsOf, unpaidLeaveDays, nextSalaryDate, lateSalaryKeepGoals, goalCuts, goalPauses },
    bills,
    incomes,
    goals,
    events,
    settings: { emergencyBuffer, holidays },
    warnings,
    nextSalaryWarnings,
  };
}
