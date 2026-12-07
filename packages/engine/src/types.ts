import type { Holiday, ISODate } from "./dates";

// Input shapes match the Prisma rows structurally, so DB results can be passed straight in.
// All money is whole paise (₹1 = 100).

export type BillKind = "rent" | "emi" | "bill" | "card" | "yearly" | "living";

export interface EngineProfile {
  salaryAmount: number;
  payDay: number;
  /**
   * Money in the account on balanceAsOf. Without balanceAsOf it is treated as the
   * money carried into this pay cycle, before this cycle's salary.
   */
  currentBalance: number;
  /** When currentBalance was true. Bills, salary and events on or before it are already inside the balance. */
  balanceAsOf?: Date | ISODate | null;
  /** Unpaid leave days taken this month; they come off the next salary. 0-31. */
  unpaidLeaveDays?: number;
  /** When the next salary will actually arrive, if later than the normal pay date. */
  nextSalaryDate?: Date | ISODate | null;
  /**
   * For this late salary only: true keeps this cycle's goal money out of the hold for bills due
   * before the salary ("Keep goal money"). Default false: the hold takes goal money after spending money.
   */
  lateSalaryKeepGoals?: boolean;
  /**
   * The user said Yes to putting less into a goal (amount in paise). Each entry applies only in the
   * pay cycle that starts on cycleStart; the money goes to spending money for that cycle.
   */
  goalCuts?: { goalId: string; amount: number; cycleStart: Date | ISODate }[] | null;
  /**
   * Pause this monthly goal for the pay cycle that starts on cycleStart; its money stays in spending money.
   * Monthly saving goals only. The goal starts again the next cycle on its own.
   */
  goalPauses?: {
    goalId: string;
    cycleStart: Date | ISODate;
    /**
     * Where the freed money goes. Leave out for all to spending money. Must add up exactly to the
     * money the goal really had this cycle.
     */
    split?: { spending: number; goals: { goalId: string; amount: number }[] } | null;
  }[] | null;
}

export interface EngineBill {
  id: string;
  name: string;
  amount: number;
  dueDay: number;
  frequency: "monthly" | "yearly";
  dueMonth?: number | null;
  priority: number;
  isVariable: boolean;
  /** Overrides the kind guessed from name and isVariable. Frequency "yearly" always wins: the bill is planned as yearly. */
  kind?: BillKind;
  /** Yearly bills only: money already put aside towards the next payment, held outside currentBalance. */
  setAsideSoFar?: number;
}

export interface EngineIncome {
  id: string;
  name: string;
  amount: number;
  expectedDay: number;
  frequency: "monthly" | "yearly" | "oneoff";
  isReliable: boolean;
}

/**
 * Two kinds. Target goal: targetAmount by deadline (both needed). Monthly saving goal:
 * monthlyAmount every cycle, no end date; targetAmount and deadline are not needed and are ignored.
 */
export interface EngineGoal {
  id: string;
  name: string;
  /** Save this much every cycle, with no end date. Makes this a monthly saving goal. */
  monthlyAmount?: number | null;
  targetAmount?: number;
  savedAmount: number;
  deadline?: Date | ISODate | null;
  /**
   * The user's goal order, like EngineBill.priority: 1 is the top. Goals are listed and funded top
   * down, and the bottom goal gives money first. Unset goals come after set ones, in the default order
   * (dated goals by nearest deadline, then monthly goals in input order). Not a whole number 1 or more: ignored, with a warning.
   */
  priority?: number | null;
}

export type EventType = "salary_received" | "card_spend" | "expense" | "income_received" | "bill_paid";

export interface EngineEvent {
  id?: string;
  type: EventType;
  amount: number;
  /** For bill_paid and income_received: the bill or income name it belongs to. */
  note?: string | null;
  date: Date | ISODate;
  /** When it was logged. Separates same-day events from a balance entered that day. */
  createdAt?: Date | string | null;
}

export interface EngineSettings {
  emergencyBuffer?: number;
  holidays?: Holiday[];
}

export interface PlanInput {
  profile: EngineProfile;
  bills: EngineBill[];
  incomes: EngineIncome[];
  goals: EngineGoal[];
  events: EngineEvent[];
  settings?: EngineSettings;
}

/**
 * "carry" is last month's shortfall, paid first from the next salary.
 * "hold" is spending money kept back for bills due before a late salary.
 */
export type BucketKind = "carry" | BillKind | "buffer" | "goal" | "hold" | "spending";

export interface Bucket {
  id: string;
  name: string;
  kind: BucketKind;
  /** What this bucket needs this cycle. */
  target: number;
  /** Real money allocated to it. */
  planned: number;
  spent: number;
  left: number;
  dueDates: ISODate[];
}

export type DecisionKind = "count_income" | "skip_income" | "already_paid" | "reserve" | "cut" | "cover_expense" | "shortfall";

export interface Decision {
  kind: DecisionKind;
  amount: number;
  /** Bucket id, or "salary" / "income" / "available" / "expense". */
  from: string;
  to: string;
  sentence: string;
}

export interface UpcomingBill {
  billId: string;
  name: string;
  amount: number;
  dueDate: ISODate;
  reserved: boolean;
  overdue: boolean;
}

export interface GoalStatus {
  goalId: string;
  kind: "monthly" | "target";
  name: string;
  remaining: number;
  monthsLeft: number;
  neededPerMonth: number;
  canSpare: number;
  onTrack: boolean;
  text: string;
}

export interface ExpectedIncome {
  name: string;
  amount: number;
  expectedDate: ISODate;
  text: string;
}

export interface Plan {
  today: ISODate;
  cycle: { start: ISODate; end: ISODate; daysLeft: number };
  money: {
    /** The balance counted: currentBalance, or 0 when it is from before this cycle. */
    openingBalance: number;
    /** The India date the balance was taken, if one was given. */
    balanceAsOf: ISODate | null;
    /** True when this cycle's salary was paid on or before balanceAsOf, so it is already in the balance. */
    salaryInBalance: boolean;
    salary: number;
    salaryExpected: number;
    salaryReceived: boolean;
    income: number;
    available: number;
  };
  expectedNotCounted: ExpectedIncome[];
  status: "okay" | "tight" | "short";
  headline: string;
  nextAction: string;
  safeToSpendToday: number;
  buckets: Bucket[];
  upcomingBills: UpcomingBill[];
  goalStatus: GoalStatus[];
  decisions: Decision[];
  shortfall: number;
  shortfallParts: { unfundedNeeds: number; uncoveredSpending: number };
  /**
   * Money that left the account this cycle (bill payments + expenses).
   * uncovered: expenses no bucket could pay for (part of the shortfall).
   * paidBeyondPlan: bill payments above what could be set aside (already counted as unfunded need).
   */
  outflows: { total: number; uncovered: number; paidBeyondPlan: number };
  warnings: string[];
  /** Set only when money is kept back for bills before a late salary: where that money came from. */
  lateHold?: { fromSpending: number; fromGoals: { goalId: string; name: string; amount: number }[] };
  /**
   * Set only when the plan is Tight and a normal day is above ₹0: how much less to put into goals
   * (bottom goal first, in the user's goal order) to bring spending back up to half a normal day.
   * A suggestion only: no bucket is changed until the user says Yes.
   */
  goalSuggestion?: {
    amount: number;
    cuts: { goalId: string; name: string; kind: "monthly" | "target"; amount: number }[];
    safeToSpendAfter: number;
    text: string;
  };
  /**
   * Set only when goals need more a month than the salary leaves after bills and Emergency money
   * (left is never below 0). A message only: no bucket is changed.
   */
  goalTooBig?: {
    needed: number;
    left: number;
    goals: {
      goalId: string;
      name: string;
      kind: "monthly" | "target";
      perMonth: number;
      /** This goal's own line, e.g. "Laptop ₹9,600: lower it or move its date." (monthly: "pause it this month"). */
      text: string;
    }[];
    text: string;
  };
}

export interface NextSalaryPlan {
  /** The normal pay date that starts the next cycle. */
  payDate: ISODate;
  /** When the salary is expected to land: payDate, or nextSalaryDate when it's late. */
  salaryDate: ISODate;
  late: boolean;
  fullSalary: number;
  unpaidLeaveDays: number;
  leaveCut: number;
  /** fullSalary - leaveCut */
  expectedSalary: number;
  /** This cycle's buffer left (after paying bills due before a late salary) minus this cycle's shortfall. */
  carryIn: number;
  plan: Plan;
}
