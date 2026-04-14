# LinkedIn Content OS

A full-stack SaaS application for LinkedIn content strategy, powered by AI.

## Features

- **Post Management**: Store and manage your LinkedIn posts with engagement metrics
- **AI Analysis**: Deep analysis of your content patterns, hooks, and engagement
- **Content Generation**: Get 10 tailored content ideas based on your winning patterns
- **"Do This Next"**: One highly specific, actionable post suggestion
- **Clean Dashboard**: Premium SaaS UI with sidebar navigation

## Tech Stack

### Backend
- Node.js + TypeScript
- Express.js
- PostgreSQL + Prisma ORM
- JWT Authentication
- OpenAI API (GPT-4o-mini)

### Frontend
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- ShadCN UI components
- Lucide React icons

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- OpenAI API key

### Backend Setup

```bash
cd backend
npm install

# Set up environment
cp .env.example .env
# Edit .env with your database URL and OpenAI API key

# Push database schema
npx prisma db push

# Start dev server
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install

# Set up environment
cp .env.example .env.local
# Edit with your API URL

# Start dev server
npm run dev
```

### Environment Variables

#### Backend (.env)
```
DATABASE_URL="postgresql://user:password@localhost:5432/linkedin_content_os"
JWT_SECRET="your-jwt-secret"
OPENAI_API_KEY="your-openai-api-key"
PORT=4000
```

#### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:4000
```

## API Endpoints

### Auth
- `POST /auth/signup` - Register new user
- `POST /auth/login` - Login
- `GET /auth/me` - Get current user
- `PUT /auth/profile` - Update profile

### Posts
- `POST /posts` - Create a post
- `GET /posts` - List all posts
- `GET /posts/:id` - Get single post
- `PUT /posts/:id` - Update post
- `DELETE /posts/:id` - Delete post
- `POST /posts/bulk` - Bulk create posts

### AI
- `POST /analyze` - Run AI analysis
- `GET /analyze` - Get latest analysis
- `POST /generate` - Generate content ideas
- `POST /next-post` - Get next post suggestion

## Project Structure

```
linkedin-content-os/
├── backend/
│   ├── src/
│   │   ├── config/       # Database & env config
│   │   ├── middleware/    # Auth middleware
│   │   ├── routes/        # API routes
│   │   ├── services/      # AI service
│   │   └── index.ts       # Server entry
│   ├── prisma/
│   │   └── schema.prisma  # Database schema
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/           # Next.js pages
│   │   ├── components/    # UI components
│   │   ├── context/       # Auth context
│   │   └── lib/           # API client & utils
│   └── package.json
└── README.md
```
