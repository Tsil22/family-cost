# Κοινά Έξοδα

Εφαρμογή για τα κοινά έξοδα και τα πάγια του σπιτιού, για δύο άτομα. Τα δεδομένα είναι κοινά (Firebase) και φαίνονται αμέσως και στα δύο κινητά.

- **Εφαρμογή (και για iPhone):** https://tsil22.github.io/family-cost/ → στο Safari «Κοινοποίηση» → «Προσθήκη στην οθόνη Αφετηρίας».

## Φάκελοι

| Φάκελος / αρχείο | Τι είναι |
| --- | --- |
| `src/koina-exoda.html` | Η εφαρμογή (μία σελίδα, ίδια με την έκδοση στο claude.ai) |
| `shim.js` | Γέφυρα: σύνδεση με email και κοινή βάση Firestore στη θέση του `claude.use("db")` |
| `config.js` | Ρυθμίσεις Firebase και τα email που έχουν πρόσβαση |
| `firestore.rules` | Κανόνες ασφαλείας Firestore (μόνο τα δύο email) |
| `build.py` | Φτιάχνει το `docs/` από τα παραπάνω |
| `docs/` | Η σελίδα GitHub Pages |

## Ρύθμιση Firebase (μία φορά)

1. https://console.firebase.google.com → **Add project** (π.χ. `family-cost`), χωρίς Analytics.
2. **Build → Authentication → Get started → Email/Password → Enable**.
3. **Build → Firestore Database → Create database** (τοποθεσία `eur3` ή `europe-west`), σε production mode.
4. **Firestore → Rules**: επικόλληση του `firestore.rules` με τα δύο email → **Publish**.
5. **Authentication → Settings → Authorized domains → Add domain**: `tsil22.github.io`.
6. **Project settings (γρανάζι) → Your apps → Web (`</>`)** → όνομα `family-cost` → αντιγραφή του `firebaseConfig` στο `config.js`.

## Build

```sh
python3 build.py
```
