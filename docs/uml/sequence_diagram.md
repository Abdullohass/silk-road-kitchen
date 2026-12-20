# UML Sequence Diagram

```text
:Guest -> :App : chooseSlot(date, time, guests)
:App -> :BookingService : findFreeTable(date, time, guests)
:BookingService -> :Table : isFree(date, time)
:Table --> :BookingService : free (bool)

alt [table found]
    :BookingService --> :App : tableNumber
    :App --> :Guest : showSlotAvailable(tableNumber)
    loop [for each dish]
        :Guest -> :App : addDish(menuItemId, quantity)
        :App -> :BookingService : addOrderItem(menuItemId, quantity)
    end
    :Guest -> :App : confirmBooking()
    :App -> :BookingService : createBookingAndPreOrder(slot, items)
    :BookingService -> :Kitchen : notifyPreOrder(summary, kitchenStartTime)
    :BookingService --> :App : confirmationNumber
    :App --> :Guest : showConfirmed(confirmationNumber)
else [no free table]
    :BookingService --> :App : alternativeSlots[]
    :App --> :Guest : suggestAlternativeTimes(alternativeSlots[])
end
```
