# PRD: Checkout, Certificates, Missions & Wallet

**Product:** CipherSchools learner platform
**Last updated:** 5 Dec 2026

This document explains how four parts of the paid learner experience work:

1. **Checkout & Payment**: buying or upgrading a plan
2. **Certificates**: what a learner must do to earn one
3. **Missions**: earning CipherCoins for learning every day
4. **Wallet**: cash earned from referrals, used to buy plans

---

## 1. Plans

Every plan lasts 12 months and is paid once a year. All plans are currently 50% off.

| Plan | Original price | You pay | What's special |
|---|---|---|---|
| **Core** | ₹7,000 | **₹3,500** | CS fundamentals and DSA Basics |
| **Plus** | ₹9,000 | **₹4,500** | Adds DSA Advanced, one Full Stack track (MERN or JFS), company practice and mock interviews |
| **Ultra** | ₹14,000 | **₹7,000** | Everything in Plus, both Full Stack tracks, 1:1 mentorship (3 sessions), 2 attempts on every test and interview |

**Upgrading:** a learner can move up at any time and pays only the difference. Their 12 months restart from the upgrade date.
*Example: Core → Plus = ₹4,500 − ₹3,500 = ₹1,000.*

---

## 2. Checkout & Payment

### Where a learner can buy

- Pricing page: plan cards, the comparison table, the bottom bar
- Dashboard: Upgrade page, plan picker in free preview, locked company practice

The button says **Get** if the learner has no plan, **Upgrade** for a higher plan, **Your plan** for the current one, and **Included** for lower plans.

### Flow

```
Click Get / Upgrade
   → Full-screen checkout page opens (/checkout)
   → Fill in details
   → (Optional) apply coupon / referral code, use wallet cash
   → Accept terms
   → Pay
   → Razorpay payment window (UPI, card, net banking)
   → Success screen → Go to dashboard
```

### Steps

**Step 1: Fill in your details**

| Field | Required? |
|---|---|
| Name | Yes |
| Phone (10-digit Indian mobile) | Yes |
| Email | Yes |
| College / Company | Yes |
| LinkedIn profile | Optional |

When upgrading, these are filled in already.

**Step 2: Choose your Full Stack track** *(Plus only)*
Pick **MERN** or **JFS**.

**Step 3: Save money (optional)**

- **Coupon code:** e.g. 10% off or ₹500 off.
- **Referral code:** a friend's code gives **₹300 off**.
- **Use wallet cash:** shown if the learner has wallet money; ticked by default.

**Step 4: Check the total**

The price summary lists each saving one below the other:

```
Plus · 12 months                ₹4,500
Core plan credit (upgrade)     −₹3,500
Coupon                          −₹X
Referral                        −₹300
Wallet cash                     −₹250
-----------------------------------------
Total                           ₹ ...
```

Savings are applied in this order: coupon → referral → wallet. The total never goes below ₹0.

**Step 5: Accept terms**
Tick "I agree to the Terms of Service and the 7-day refund policy".

**Step 6: Pay**

| Situation | What happens |
|---|---|
| Total is more than ₹0 | Button says **Pay ₹X**. Razorpay's secure window opens for UPI / card / net banking |
| Wallet covers the full amount | Button says **Get plan with wallet**. No payment window; the plan activates straight away |

If any detail is missing or wrong, the learner sees a message under that field and payment does not start.

### Result

| Outcome | What the learner sees |
|---|---|
| **Success** | "Payment successful" (or "You're now on Plus"), valid-till date, amount paid, amount paid from wallet, payment ID, receipt email, **Go to my dashboard** |
| **Closed the payment window** | "Payment was cancelled. You can try again." |
| **Payment failed** | The reason from Razorpay; they can try again |

After success, wallet cash used is deducted and the plan is active right away.

---

## 3. Certificates

### What can be earned

- One certificate for each module.
- **DSA has two separate certificates:** DSA Basics and DSA Advanced.
- Each certificate has a unique serial number.
- Free preview users see certificates locked ("Earned with a plan").

### How to earn a certificate

The certificates page shows these as four steps:

| Step | Requirement |
|---|---|
| **1. Videos watched** | Watch at least **80%** of the lectures in the module |
| **2. Problems solved** | Solve at least **80%** of the practice problems |
| **3. 70% test average** | Attempt **every** test. In **each subject**, the average of the test scores must be **70% or more** |
| **4. 70% in mock interview** | Attend the mock interview for each subject and score **70% or more** |

*Test average example: a subject has 3 tests scored 70%, 70%, 70% → (70 + 70 + 70) ÷ 3 = 70% ✓*

### When the mock interview opens

| Item | Opens when |
|---|---|
| Mock interview | 100% of the subject's lectures are watched |

### Mock interview flow

```
Finish all lectures → Book a slot → Pick a time → Attend → Get score
   → 70% or more: counts toward the certificate ✓
   → Below 70%: "Book a retake" and try again
```

### Certificate card

- Shows a preview of the certificate, blurred until earned, with "% complete".
- Shows a checklist of the 4 steps with progress, e.g. "Watch 80% videos · 12/16".
- Once earned: "Earned on {date}", **View**, and **Print / Save as PDF**.

---

## 4. Missions (CipherCoins)

### Idea

Learners earn coins for **doing**, not just watching: signing in, solving problems, practicing every week and keeping a streak. **Watching videos earns no coins.**

### How a mission works

```
Do the task → Mission shows "Claim" → Click Claim → Coins added
```

Daily sign-in is added automatically when the learner opens the dashboard (a small "+1" pop-up appears).

### Daily missions (reset at midnight)

| Mission | Coins |
|---|---|
| Sign in | +1 |
| Solve the Problem of the Day | +1 |
| Share your learning progress on LinkedIn | +1 |

**LinkedIn sharing flow**

1. Click **Share** on the mission.
2. Copy the day's tag, e.g. **#Day1 at CipherSchools** (next post #Day2, and so on).
3. Click **Open LinkedIn**: the post box opens with the tag filled in.
4. Publish the post, copy its link.
5. Paste the link and click **Submit**.
6. +1 coin is ready to claim.

The link must be a real LinkedIn post, and the same post can't be used twice.

### Weekly practice missions (Monday to Sunday)

| Solve this many questions in a week | Coins |
|---|---|
| 15 | +7 |
| 25 | +14 |
| 50 | +28 |

Each one shows a small progress bar, e.g. "9 / 15".

### Streak bonuses

A learning day = solving a problem, taking a test or attending an interview.

| Learn this many days in a row | Coins |
|---|---|
| 3 days | +3 |
| 7 days | +7 |
| 14 days | +14 |
| 30 days | +30 |

### One-time bonuses

| Bonus | Coins |
|---|---|
| Welcome bonus | +100 |
| Complete your profile | +50 |

### Levels

Coins earned raise the learner's level (Level 1 to Level 10). Spending coins never lowers a level.

### Rewards page tabs

**Missions · Wallet · Levels · How to earn · Goodies (coming soon) · History**

---

## 5. Wallet

### Idea

The wallet holds **real money (₹)** earned by referring friends. It can be used for **any CipherSchools purchase**: a new plan, an upgrade, or anything launched later.
Coins are for learning; wallet cash is for referrals.

### Referral flow

```
Learner shares their referral code
   → Friend buys a plan using the code and gets ₹300 off
   → ₹250 is added to the learner's wallet
```

### Using wallet cash

1. Open checkout for any plan.
2. "Use wallet cash" is ticked automatically.
3. The wallet amount is taken off the total (up to the full price).
4. Pay the rest, or nothing if the wallet covers it all.
5. The amount used is deducted from the wallet after the purchase succeeds.

### Where learners see the wallet

| Place | What's shown |
|---|---|
| **Rewards page, top** | Wallet card next to the level card, showing the balance |
| **Wallet tab** | Balance + **Use on a plan** button; "Fill your wallet" in 3 steps with the referral code to copy; list of money added and spent |
| **How to earn tab** | Referrals: ₹250 cash (with a wallet icon) |
| **Checkout** | Use wallet cash option, wallet line in the total, "Paid from wallet" on the receipt |

---

## 6. Rules to confirm before launch

1. Prices, codes and wallet balance must be checked on the server, not only in the browser.
2. A plan should activate only after the payment is confirmed by Razorpay.
3. Learners must not be able to use their own referral code.
4. If a friend gets a refund within 7 days, should the ₹250 referral cash be taken back?
5. Can wallet cash expire? (Recommended: it cannot be withdrawn as money.)
6. How many mock interview retakes are allowed?
7. The welcome (+100) and profile (+50) bonuses and the level targets are large compared to the +1 daily missions. Should they be scaled down?
8. What will the Goodies store offer, and for how many coins?

---

## 7. How we'll measure success

| Area | What to track |
|---|---|
| Checkout | How many who open checkout complete payment |
| Upgrades | How many learners upgrade from the dashboard |
| Referrals | Referral codes used each week; wallet cash spent |
| Missions | Learners completing at least one mission daily; 7-day streaks |
| Certificates | Learners earning at least one certificate; which step they get stuck on |
