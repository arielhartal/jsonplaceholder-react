# React Posts App

A simple React application that fetches posts from the JSONPlaceholder API, displays them in a user-friendly way, and allows for basic interactions like viewing details, searching, and adding new posts.

## Features

- **Display Posts:** Fetches and displays a list of posts from JSONPlaceholder in a card layout.
- **View Post Details:** Click a post to see its details and comments.
- **Search Functionality:** Filter posts by title using the search bar.
- **Add New Post:** Create a new post with a title and body (note: new posts are local only, due to API limitations).
- **Responsive Design:** Works well on both desktop and mobile screens.
- **Loading & Error Handling:** Shows loading skeletons and error messages as needed.

## Getting Started

### Prerequisites
- Node.js (v16 or higher recommended)
- npm

### Installation
1. Clone this repository:
   ```sh
   git clone https://github.com/your-username/jsonplaceholder-react.git
   cd jsonplaceholder-react
   ```
2. Install dependencies:
   ```sh
   npm install
   ```
3. Start the development server:
   ```sh
   npm run dev
   ```
4. Open [http://localhost:5173](http://localhost:5173) in your browser.

## Notes
- New posts are not persisted on the server (JSONPlaceholder limitation). They exist only in your browser session.
- The app uses React functional components, hooks, and React Router.
- All API requests use the Fetch API.

## Additional Features
- Local posts are clearly marked in the UI.
- Clean, modern UI with basic styling.
