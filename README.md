# RoomGen AI

## Run locally

1. Copy `backend/.env.example` to `backend/.env` and set `OPENROUTER_API_KEY` to your OpenRouter key. Keep this key on the server; never put it in frontend environment variables.
2. Double-click `start.bat` from the project folder. It starts the backend and frontend and opens `http://127.0.0.1:5173`.

The frontend sends uploaded photos and design choices to `http://localhost:5000/api/design` by default. The backend uses OpenRouter's `microsoft/mai-image-2.7-flash` image model; set `OPENROUTER_IMAGE_MODEL` in `backend/.env` to select another compatible model. To use a different backend URL, set `VITE_ROOMGEN_API_URL` in the frontend environment and restart Vite.
