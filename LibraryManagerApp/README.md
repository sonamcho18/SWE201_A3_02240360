## Report

### Features

- Token-based sign in / sign up (demo auth).
- Create, edit, and delete books with client-side validation.
- Search and filter by title, author, genre, and reading status.
- Book detail view with star rating and notes.
- Clear loading, empty, and error states with retry.

### Project overview

Library Manager is a React Native (Expo SDK 54) CRUD app for personal book tracking. It uses a mock REST API (JSON Server) for books and authors, and manages global state via the Context API + `useReducer`.

### Project structure

- src/api/: axios client and API services.
- src/components/: reusable UI components.
- src/config/: central config and constants.
- src/hooks/: custom hooks (auth, forms, list fetching).
- src/navigation/: typed route params.
- src/screens/: login, list, detail, and form screens.
- src/state/: store, reducer, and persistence.
- src/types/: shared domain types.
- src/utils/: validation and theme.
- backend/: JSON Server database.

### Run it

```bash
npm install
npm run backend
npm start
```

For a physical phone, set `USE_PHYSICAL_DEVICE = true` and set `LAN_IP` in src/config/index.ts to your computer's IP.

### Screenshot links

- ![Library](docs/library.png)
- ![Add Book](docs/add.png)
- ![Edit Book](docs/editbook.png)
- ![Book Detail](docs/bookdetail.png)
- ![Backend](docs/backend.png)

### Conclusion

The project delivers a complete, well-structured library manager with a clean UI, reliable state handling, and a mock backend suitable for demos and future API integration.

## Known limitations

Auth is dummy (no real credential check) so the app runs anywhere; the token-injection plumbing is real, so swapping in a live endpoint only means editing `src/api/auth.ts`. JSON Server stores data in a local file, so editing `db.json` resets it.
