# Competitor review: 4 money apps
Draft. Shahid approves.

Tags: READ = seen in a search result from the URL given. INFERRED = from memory or a guess, not checked. Stories 1 to 5 are in docs/design/user-stories.md.

## YNAB
What it is: US zero-based budgeting app on web, iOS and Android, paid subscription. READ (https://www.experian.com/blogs/ask-experian/you-need-a-budget-app-review/)
Good: every rupee of income gets a job before it is spent, which matches "bills first, then spend". READ (https://www.ynab.com/llms.txt)
Good: saves ahead for non-monthly costs ("true expenses") so they never surprise you. READ (https://time.com/personal-finance/article/ynab-review)
Bad: the method is demanding; new users say it is too complicated in week one. READ (https://www.trustpilot.com/review/youneedabudget.com)
Bad: no bill tracking or bill reminders inside the app, per one review. READ (https://www.cnbc.com/select/ynab-budgeting-app-review/)
Copy: set aside rent, EMIs and bills before anything is "free" to spend (story 4, Bills screen). INFERRED
Copy: spread a yearly cost into a small monthly set-aside (story 4, Goals screen). INFERRED
Pitch: give every dollar a job and stop living paycheck to paycheck. READ (https://www.ynab.com/llms.txt)
Complaints: price feels too high for a budgeting app. READ (https://www.trustpilot.com/review/youneedabudget.com)
Complaints: steep learning curve; mobile app weaker than web, little offline use. READ (https://pocketclear.app/blog/ynab-complaints-problems.html, competitor blog)
Complaints: a June 2026 redesign and in-app ads drew a wave of 1-star reviews. READ (https://mwm.ai/articles/ynab-v26-20-adds-ceo-book-ads-sparks-user-outrage-over-ui-changes-in-june-2026, single secondary source)

## Goodbudget
What it is: digital envelope budgeting app, manual entry by default, free tier plus paid plan. READ (https://www.experian.com/blogs/ask-experian/goodbudget-budgeting-app-review/)
Good: each envelope has a clear limit, so "how much is left" is always visible. READ (https://www.experian.com/blogs/ask-experian/goodbudget-budgeting-app-review/)
Good: separate envelopes for annual or irregular costs. READ (https://apps.apple.com/app/id471112395)
Good: refill choices on payday (top off, roll over, set amount). READ (https://apps.apple.com/ca/app/id471112395)
Bad: free tier caps envelopes and accounts, users say it is not useful unless you pay. READ (https://chromewebstore.google.com/detail/nkhffmghajhedigppmcgiefaddneijge/reviews?hl=en, reviews from 2016-17)
Bad: many envelopes to manage; the user does the planning, the app only holds the numbers. INFERRED
Copy: show "left after bills" next to each set-aside, not a full ledger (Home, story 2). INFERRED
Copy: refill set-asides when salary lands (story 5, Home next-salary card). INFERRED
Pitch: envelope budgeting made digital, shared with your household. INFERRED (paraphrase from memory; listing https://apps.apple.com/us/app/-/id471112395 not read in full)
Complaints: free version too limited (envelope cap). READ (https://chromewebstore.google.com/detail/nkhffmghajhedigppmcgiefaddneijge/reviews?hl=en)
Complaints: typing every transaction by hand is tiring. READ (https://www.cnbc.com/select/goodbudget-app-review/)
Complaints: basic reports and basic mobile apps. READ (https://budgettools-net.pages.dev/goodbudget-review.html)

## Money Manager (Realbyte)
What it is: manual income and expense tracker, free with ads, paid sync, popular in India. READ (https://apps.apple.com/app/id560481810); "popular in India" INFERRED
Good: very fast manual entry; users praise its simplicity. READ (https://apps.apple.com/gb/app/id564730202)
Good: calendar view of daily spends. READ (https://mwm.ai/apps/money-manager-expense-budget/560481810)
Bad: it records the past but does not say what you can spend next. INFERRED
Bad: ads in the free tier; cross-device sync is a paid add-on. READ (https://pocketclear.app/blog/pocket-clear-vs-money-manager.html, competitor blog)
Copy: amount-first entry, one tap to save (story 3, Quick add sheet). INFERRED
Copy: entries grouped by day, newest first (Entry history screen). INFERRED
Pitch: simple expense and budget tracker, like a household account book. READ (https://apps.apple.com/app/id560481810)
Complaints: data did not sync between phone, tablet and PC. READ (https://apps.apple.com/us/app/id564730202?l=en-us)
Complaints: backup restore confusing; app feels unintuitive to some. READ (https://apps.apple.com/us/app/id564730202?l=en-us)
Complaints: ads after manual sync. READ (https://pocketclear.app/blog/pocket-clear-vs-money-manager.html, competitor blog)

## Axio (formerly Walnut)
What it is: Indian money manager that reads bank SMS, now inside a lending app (pay later, loans, FDs). READ (https://www.apkmirror.com/apk/axio-digital-pvt-ltd/axio-expense-tracker-bnpl/axio-expense-tracker-bnpl-8-5-8-release/)
Good: zero-typing tracking for Indian banks; credit card bill reminders. READ (https://www.apkmirror.com/apk/axio-digital-pvt-ltd/axio-expense-tracker-bnpl/axio-expense-tracker-bnpl-8-5-8-release/)
Good: speaks to Indian money life (cards, EMIs, rupees). INFERRED
Bad: the tracker is now a doorway to loans and pay-later at 14% to 35% a year. READ (https://apps.apple.com/in/app/axio-bnpl-personal-loan/id6449531839)
Bad: needs SMS permission, which many users distrust. Permission READ (same URL); distrust INFERRED
Copy: list of upcoming bills with due dates and amounts (story 4, Bills screen). INFERRED
Copy: plain Indian terms (salary, EMI, rent) in onboarding (story 1, Onboarding). INFERRED
Pitch: expense tracker and budget for India, plus pay later and personal loans. READ (https://apps.apple.com/in/app/axio-bnpl-personal-loan/id6449531839)
Complaints: loan recovery messages sent to a user who never took a loan. READ (https://www.consumercomplaints.in/bycompany/axio-a643955.html, one complaint only)
Complaints: users miss the old Walnut tracker after the lending pivot. INFERRED
Complaints: SMS parsing misses or mislabels some transactions. INFERRED

## Takeaways for wireframes
- Home leads with one number and one reason, not envelopes or a ledger (story 2). INFERRED from YNAB and Goodbudget complaints above.
- Quick add sheet: amount first, text like "450 swiggy", saved in one tap (story 3). INFERRED
- Bills and Goals show money already set aside before "safe to spend" (story 4). INFERRED
- Onboarding stays at 4 steps with Indian words; no budgeting method to learn (story 1). INFERRED
- Settings and Delete account: no loan offers, ever; any Pro offer stays optional and never blocks Delete account. INFERRED

## What makes Spendura different
- "One number, no budget to build." Answers YNAB's learning-curve complaint and Goodbudget's many-envelopes problem (Bad line above). INFERRED
- "Built for Indian salary days: late salary and unpaid leave handled." YNAB and Goodbudget pitch to US households; none pitch around payday. INFERRED
- "Free core, no loans, no SMS permission." Answers Axio's loan pivot and Goodbudget's free-tier complaint. INFERRED
