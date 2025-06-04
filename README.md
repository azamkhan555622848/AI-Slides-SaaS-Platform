# AI Slide Builder X

AI Slide Builder X is a cutting-edge, AI-powered SaaS platform designed to revolutionize the way users create presentations. By leveraging advanced AI models like DeepSeek, this application automates and enhances the slide generation process, allowing users to produce professional, visually appealing slides with minimal effort.

The platform features an intuitive interface where users can interact with an AI assistant to request slides on various topics, edit generated content via a code editor or a visual AST (Abstract Syntax Tree) editor, and manage their presentations seamlessly.

## Features

*   **AI-Powered Slide Generation:** Utilizes DeepSeek API to generate HTML-based slide content from user prompts.
*   **Chat Interface:** Users can interact with an AI assistant through a chat interface to request new slides and content.
*   **Multiple Editing Modes:**
    *   **Code Editor:** Allows direct editing of slide HTML for fine-grained control.
    *   **Visual AST Editor (Planned/In-Progress):** Aims to provide a visual way to manipulate the structure and content of slides.
*   **Real-time Preview:** See live updates of your slides as you edit or as AI generates them.
*   **Slide Management:** Add, delete, duplicate, and reorder slides within a presentation.
*   **Theming:** Apply different themes to customize the look and feel of presentations. (ThemeSelector component included)
*   **Context-Aware State Management:** Uses React Context API (`SlideContext`) for robust state management across components.
*   **Responsive Design:** Built with Tailwind CSS for a modern and responsive user interface.
*   **Environment Variable Configuration:** Securely manages API keys using `.env` files.
*   **Keyboard Shortcuts:** Enhances user experience with keyboard navigation for slides.
*   **Filmstrip Navigation:** Provides a thumbnail view of all slides for easy navigation.

## Tech Stack

*   **Frontend:** React, TypeScript, Vite
*   **UI Components:** Shadcn UI (accessible and customizable components)
*   **Styling:** Tailwind CSS
*   **AI Integration:** DeepSeek API (for slide content generation)
*   **Code Editing:** Monaco Editor (integrated into the `CodeEditor` component)
*   **State Management:** React Context API
*   **Routing:** (Implicitly, likely React Router or similar if a multi-page app structure is fully developed)
*   **Utility Libraries:** `nanoid` (for unique ID generation), `lucide-react` (for icons)

## Getting Started

These instructions will get you a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

*   Node.js (v18 or later recommended)
*   npm (or yarn/pnpm)
*   A DeepSeek API Key

### Installation

1.  **Clone the repository (or your fork):**
    ```bash
    git clone https://github.com/azamkhan555622848/AI-Slides-SaaS-Platform.git
    cd AI-Slides-SaaS-Platform
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```
    (or `yarn install` or `pnpm install`)

3.  **Set up environment variables:**
    Create a `.env` file in the root of your project and add your API keys:
    ```env
    VITE_DEEPSEEK_API_KEY=your_deepseek_api_key_here
    VITE_SUPABASE_URL=your_supabase_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
    ```
    Replace the placeholders with your actual credentials.

4.  **Run the development server:**
    ```bash
    npm run dev
    ```
    The application should now be running, typically at `http://localhost:5173` (Vite's default) or as specified in your Vite config (logs indicate `http://localhost:8083` from previous runs).

## Project Structure (Key Components/Contexts)

*   `src/components/AskAI.tsx`: Handles interaction with the DeepSeek API and the chat interface.
*   `src/components/SlideCanvas.tsx` (or `src/components/editor/EditorCanvas.tsx`): Responsible for rendering the slide previews.
*   `src/components/editor/EditorSidebar.tsx`: Contains the AI chat, code editor, and visual editor tabs.
*   `src/contexts/SlideContext.tsx`: Manages the global state for slides, current slide, themes, and related operations.
*   `src/types/`: Contains TypeScript type definitions for slides, AST, themes, etc.
*   `src/services/`: Includes services like `themeService.ts`.
*   `src/utils/`: Contains utility functions like AST serializers and constants.

## Contributing

Contributions are welcome! If you have suggestions for improvements or want to contribute to the development, please feel free to:

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## License

This project is currently not under a specific open-source license. Please contact the repository owner for licensing information.

## Acknowledgements

*   Shadcn UI for the component library.
*   DeepSeek for the powerful AI model.
*   React & TypeScript communities.

---

*This README was co-generated with an AI assistant.*
