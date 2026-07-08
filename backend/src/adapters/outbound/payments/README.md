# adapters/outbound/payments/

Stripe adapter lands here. Vendor name appears ONLY inside this
directory. Swapping providers means adding a sibling directory and
flipping wiring in `composition.ts`; nothing in `application/` moves.
