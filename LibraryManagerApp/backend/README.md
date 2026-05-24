# Backend — JSON Server (Mock REST API)

Mock REST backend powered by [JSON Server](https://github.com/typicode/json-server), serving `db.json`.

## Run it (from the project root)

```bash
npm run backend
```

Runs `json-server --watch backend/db.json --port 3001 --host 0.0.0.0`.
API base: `http://localhost:3001`.

## Endpoints

| Method | URL           | Purpose             |
| ------ | ------------- | ------------------- |
| GET    | `/books`      | List all books      |
| GET    | `/books/:id`  | Get one book        |
| POST   | `/books`      | Create a book       |
| PATCH  | `/books/:id`  | Update a book       |
| DELETE | `/books/:id`  | Delete a book       |
| GET    | `/authors`    | List all authors    |

To reset data, revert `db.json` (`git checkout backend/db.json`).
