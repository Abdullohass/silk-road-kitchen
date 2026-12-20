# UML Class Diagram

## Classes
- **Customer**
  - `name: String`
  - `phone: String`
  - `getBookings(): List<Booking>`
- **Booking**
  - `date: Date`
  - `time: Time`
  - `guests: int`
  - `status: BookingStatus` (`requested | confirmed | cancelled`)
  - `confirm(): void`
  - `cancel(): void`
- **Table**
  - `number: int`
  - `seats: int`
  - `isFree(date: Date, time: Time): bool`
- **PreOrder**
  - `pickupTime: Time`
  - `total(): int`
  - `kitchenStartTime(): Time`
- **OrderItem**
  - `quantity: int`
  - `subtotal(): int`
- **MenuItem**
  - `name: String`
  - `category: String`
  - `priceUzs: int`
  - `prepTimeMin: int`

## Relationships & Multiplicities
- `Customer` `1` — makes — `0..*` `Booking`
- `Booking` `0..*` — reserves — `1` `Table`
- `Booking` `1` ◆—— has —— `0..1` `PreOrder` (composition: PreOrder cannot exist without Booking)
- `PreOrder` `1` ◆—— contains —— `1..*` `OrderItem` (composition)
- `OrderItem` `0..*` — references — `1` `MenuItem`
