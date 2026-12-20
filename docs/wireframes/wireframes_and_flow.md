# Wireframes and User Flow — Silk Road Kitchen

## Screens
1. **Home:** Title, photo box, "Open daily 11:00–23:00", `[Book a table]`, `[View menu]`, Tab bar (`Home | Menu | Bookings`).
2. **Menu:** Category tabs (`All | Plov | Salads | Drinks`), dish cards with price in UZS & prep time, `[Pre-order / Book]`, Tab bar.
3. **Dish details:** Dish photo, name, price in UZS, prep time (min), description, `[- 1 +]`, `[Add to pre-order]`, `[Back to menu]`.
4. **Book a table:** Date picker, Time picker, Guests `[- 4 +]`, `[Check availability]`, Tab bar.
5. **Pre-order:** List of chosen items with `[- qty +]`, Total in UZS, calculated Kitchen Start Time, `[Confirm booking]`.
6. **Booking confirmed:** Confirmation number (`#SRK-...`), date/time/table/guests, pre-order summary, `[View My bookings]`.
7. **My bookings:** List of bookings with status (`requested | confirmed | cancelled`), `[Cancel]` button, Tab bar.

## User Flow: Book a table for 4 on Friday 19:00 + 1 Plov + 2 Salads
```text
[Home]
  -- tap "Book a table" --> [Book a table]
  -- choose Friday, 19:00, 4 guests & tap "Check availability" --> <Free table?>
        |-- [No]  --> show suggested alternative times -- tap new time --> <Free table?>
        |-- [Yes] --> [Menu]
                        -- tap "Plov" --> [Dish details] -- tap "Add (1)" --> [Menu]
                        -- tap "Achichuk Salad" --> [Dish details] -- tap "Add (2)" --> [Pre-order]
                        -- tap "Confirm booking" --> [Booking confirmed]
                        -- tap "View My bookings" --> [My bookings]
```
