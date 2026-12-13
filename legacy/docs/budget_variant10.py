from collections import defaultdict

income_by_category = defaultdict(float)
total_balance = 0

with open("budget.txt", "r", encoding="utf-8") as file:
    for line in file:
        line = line.strip()
        if not line:
            continue

        category, amount_text = line.split(";")
        amount = float(amount_text)

        income_by_category[category] += amount
        total_balance += amount

with open("budget_report.txt", "w", encoding="utf-8") as file:
    file.write("БЮДЖЕТ ЕСЕБІ\n\n")

    for category, amount in income_by_category.items():
        file.write(f"{category}: {amount:.2f} тг\n")

    file.write(f"\nЖалпы қалдық: {total_balance:.2f} тг\n")

if total_balance < 0:
    print(f"Жетіспейтін сома: {-total_balance:.2f} тг")
