# FitTrack - AI Fitness Data Tracker

## Overview

FitTrack is an AI-powered fitness data tracking application that allows users to log workouts through multiple input modalities: image uploads, voice recordings, and text descriptions. The application leverages Google's Gemini AI to extract and structure workout data automatically, transforming unstructured input into organized, searchable fitness records.

The primary goal is to reduce friction in workout logging by accepting natural, flexible input formats and converting them into structured data that users can review, edit, and save.

## Recent Changes (October 14, 2025)

### Input Source Tracking & Storage (October 14, 2025)
- **Added input metadata tracking** to workouts table:
  - `input_type`: Tracks whether workout was logged via image, audio, or text
  - `input_image_url`, `input_audio_url`, `input_text`: Stores original input source
  - `raw_ai_response`: Preserves original WORKOUT_SCHEMA format from Gemini
- **Implemented object storage integration**:
  - Images uploaded to Replit App Storage during processing via `POST /api/process-image`
  - Object paths stored in database for future reference
  - Audio recording storage noted as future enhancement (requires MediaRecorder API)
- **Enhanced UI to display input source**:
  - Input type badge with icons (Camera/Mic/Type) shows how workout was logged
  - "View JSON" now displays raw WORKOUT_SCHEMA format instead of transformed data
- **Reference examples** remain text-based for AI training purposes
  - Schema supports multi-modal inputs but examples use `input_type: 'text'`
  - `raw_text_input` field contains workout descriptions from original `raw_ocr_input`

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18+ with TypeScript, using Vite as the build tool and development server.

**Routing**: Wouter for lightweight client-side routing with a single-page application structure.

**State Management**: 
- TanStack Query (React Query) for server state management and API data fetching
- Local React state (useState) for UI-specific state
- No global state management library (Redux/Zustand) - keeping state localized to components

**UI Component System**: 
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for styling with a custom design system
- Material Design 3 principles adapted for fitness tracking
- Dark mode as the default theme with light mode support

**Design System**:
- Primary color: Energetic green (142 76% 45%) for fitness/progress indicators
- Typography: Inter font family for readability, JetBrains Mono for data display
- Utility-first CSS approach emphasizing data clarity over decoration
- Custom elevation system using `hover-elevate` and `active-elevate-2` utilities

**Component Organization**:
- Feature components in `/client/src/components/` (EmptyState, ImageUpload, VoiceRecorder, TextInput, WorkoutCard, etc.)
- Reusable UI primitives in `/client/src/components/ui/`
- Example/demo components in `/client/src/components/examples/`

### Backend Architecture

**Runtime**: Node.js with Express.js framework

**Language**: TypeScript with ES modules

**API Design**: RESTful HTTP endpoints
- GET `/api/workouts` - Retrieve all workouts
- GET `/api/workouts/:id` - Retrieve single workout
- POST `/api/workouts` - Create workout manually
- DELETE `/api/workouts/:id` - Delete workout
- POST `/api/process-image` - Process workout from images
- POST `/api/process-text` - Process workout from text
- POST `/api/upload-url` - Get presigned upload URL for images/audio
- GET `/objects/*` - Download files from object storage

**Data Validation**: Zod schemas generated from Drizzle ORM models ensure type-safe validation at API boundaries.

**File Upload Handling**: Multer middleware with in-memory storage (10MB file size limit) for processing workout images before AI extraction.

**Storage Abstraction**: IStorage interface allows switching between storage implementations:
- MemStorage: In-memory storage for development/testing
- Database storage (PostgreSQL via Drizzle ORM) for production

### Data Storage

**ORM**: Drizzle ORM for type-safe database operations

**Database**: PostgreSQL (via Neon serverless driver)

**Schema Design**:
- `users` table: User authentication (id, username, password)
- `workouts` table: Workout records with JSONB for flexible exercise data structure
  - Stores exercises as JSON array allowing varied properties per exercise type
  - Supports strength training (sets, reps, weight), cardio (duration, distance), and mixed workouts
- `reference_examples` table: AI training examples supporting multi-modal inputs
  - `input_type`: Type of input ('text', 'image', 'audio')
  - `raw_text_input`: Text-based workout descriptions
  - `image_url`: Object storage path for workout images
  - `audio_url`: Object storage path for workout audio recordings
  - `structured_json_output`: Expected AI output for the given input
  - Tags and metadata for semantic search and retrieval

**Migration Strategy**: Drizzle Kit for schema migrations stored in `/migrations/`

### AI Integration

**Provider**: Google Gemini AI via `@google/genai` SDK

**Model**: Gemini 2.0 Flash (configurable for Pro variant)

**Capabilities**:
1. **Multimodal Processing**: Accepts images and text inputs
2. **Structured Output**: JSON schema enforcement for consistent workout data extraction
3. **Context Understanding**: Interprets workout terminology, units, and common fitness notation

**Workflow**:
1. User submits input (image, voice-to-text, or text)
2. Backend sends to Gemini API with structured schema constraints
3. AI extracts: date, workout type, exercises (with sets/reps/weight/duration/distance), notes, heart rate, calories
4. Frontend displays structured data for user review
5. User confirms and saves to database

**Schema Enforcement**: Predefined JSON schema ensures AI returns consistent workout structure with required fields (name, type, exercises) and optional metadata (notes, heart rate, calories).

### Voice Recognition

**Implementation**: Browser Web Speech API (SpeechRecognition/webkitSpeechRecognition)

**Flow**:
1. Client-side voice recording with real-time transcription
2. Continuous recognition with interim results
3. Transcribed text sent to backend for AI processing (same pipeline as text input)

**Fallback**: Graceful degradation with permission error handling and browser compatibility checks.

### Session Management

**Strategy**: Session-based authentication using express-session with PostgreSQL session store (connect-pg-simple).

**Current State**: Authentication infrastructure present but not fully implemented in routes - user table exists but login/signup endpoints not visible in current codebase.

### Build and Deployment

**Development Mode**:
- Vite dev server with HMR
- Concurrent Express API server
- Source maps and runtime error overlay for debugging

**Production Build**:
- Vite builds frontend to `/dist/public/`
- esbuild bundles backend to `/dist/index.js`
- Single Node.js process serves both static assets and API

**Environment Configuration**:
- `DATABASE_URL`: PostgreSQL connection string
- `GEMINI_API_KEY`: Google AI API key
- `PUBLIC_OBJECT_SEARCH_PATHS`: Comma-separated paths for public object storage
- `PRIVATE_OBJECT_DIR`: Directory for private user uploads in object storage

## External Dependencies

### AI Services
- **Google Gemini API**: Core AI processing for workout data extraction from images and text. Requires API key configuration via `GEMINI_API_KEY` environment variable.

### Database
- **Neon PostgreSQL**: Serverless PostgreSQL database using `@neondatabase/serverless` driver
- **Drizzle ORM**: Type-safe ORM for database operations and schema management
- **connect-pg-simple**: PostgreSQL session store for express-session

### UI Framework
- **Radix UI**: Headless component primitives for accessible UI components (20+ components including Dialog, Dropdown, Select, etc.)
- **shadcn/ui**: Pre-built component library built on Radix UI
- **Tailwind CSS**: Utility-first CSS framework with custom configuration

### Browser APIs
- **Web Speech API**: Client-side speech recognition for voice input (browser-dependent availability)
- **FileReader API**: Client-side image preview generation

### Build Tools
- **Vite**: Frontend build tool and dev server with React plugin
- **esbuild**: Backend bundler for production builds
- **TypeScript**: Type system across entire stack

### Development Tools
- **Replit Vite Plugins**: Development banner, cartographer for Replit IDE integration
- **Runtime error overlay**: Enhanced error reporting in development

### File Handling
- **Multer**: Multipart form data handling for image uploads with memory storage strategy
- **@google-cloud/storage**: Google Cloud Storage SDK for Replit App Storage integration
- **Uppy**: File upload UI library with AWS S3 compatible uploads (@uppy/core, @uppy/aws-s3, @uppy/dashboard, @uppy/react)

### Date/Time
- **date-fns**: Date manipulation and formatting utilities

### Form Management
- **React Hook Form**: Form state management
- **@hookform/resolvers**: Zod schema validation integration

### Utility Libraries
- **class-variance-authority**: Type-safe variant handling for components
- **clsx** & **tailwind-merge**: Conditional className composition
- **nanoid**: Unique ID generation