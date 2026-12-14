# Firestore Security Rules Verification — Promotions (`promos`)

## Test Cases

| Screenshot | Test Case | Operation | Actor / UID | Target Document | Result |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `1.png` | Shop Owner Create Promo | `create` | Shop Owner (`9hqIeRhENFa5CHZJVDOfBV22aKc2`) | `promos/...` | **Allowed** (`Simulated write allowed`) |
| `2.png` | Unauthorized User Create Promo | `create` | Non-Owner (`student_unauthorized_999`) | `promos/...` | **Denied** (`Simulated write denied`) |
| `3.png` | Student Checkout Atomic `+1` Increment | `update` | Student (`dql4wQq64dfVBuXC0RXXCPsFMMD2`) | `promos/G4HG9Y0HduzHhMZOBKNR` | **Allowed** (`Simulated write allowed`) |
| `4.png` | Student Tamper / Jump Usage Count (`5`) | `update` | Student (`dql4wQq64dfVBuXC0RXXCPsFMMD2`) | `promos/G4HG9Y0HduzHhMZOBKNR` | **Denied** (`Simulated write denied`) |

## Conclusion

All four Firestore Rules Playground simulations passed as expected. Promo creation and administrative edits are strictly restricted to the verified shop owner (`ownerUid`), while signed-in students are only permitted to atomically increment `publicUsedCount` by `+1` on active promos during checkout without tampering with protected fields or jumping redemption counts.
